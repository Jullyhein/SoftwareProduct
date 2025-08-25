import os
import random
from datetime import datetime, timedelta
from flask import Blueprint, request, jsonify, current_app
from twilio.rest import Client
import jwt
from models import db, Seller


bp = Blueprint('auth', __name__, url_prefix='/auth')

# Carrega envs (delegue para app factory se preferir)
JWT_ALGORITHM = os.getenv('JWT_ALGORITHM', 'HS256')
ACCESS_TOKEN_EXPIRE_MINUTES = int(os.getenv('ACCESS_TOKEN_EXPIRE_MINUTES', '60'))
SECRET_KEY = os.getenv('SECRET_KEY', 'change-me')


TWILIO_ACCOUNT_SID = os.getenv('TWILIO_ACCOUNT_SID')
TWILIO_AUTH_TOKEN = os.getenv('TWILIO_AUTH_TOKEN')
TWILIO_WHATSAPP_NUMBER = os.getenv('TWILIO_WHATSAPP_NUMBER', 'whatsapp:+14155238886')


twilio_client = Client(TWILIO_ACCOUNT_SID, TWILIO_AUTH_TOKEN)


def _e164_whatsapp(phone: str) -> str:
    phone = phone.strip()
    if not phone.startswith('+'):
        raise ValueError('Telefone deve estar no formato E.164, ex: +55DDDNUMERO')
    return f'whatsapp:{phone}'



def _rand_code(n=4) -> str:
    start = 10**(n-1)
    end = (10**n) - 1
    return str(random.randint(start, end))


def _send_whatsapp(body: str, to_phone_e164: str):
    """
    Envia mensagem de WhatsApp via Twilio.
    - Não dispara 500 se credenciais não estiverem configuradas (apenas loga e retorna None)
    - Normaliza o número para formato 'whatsapp:+55...'
    - Lança RuntimeError com contexto real se o Twilio retornar erro
    """
    # Se estiver sem credenciais (ex.: em dev), não quebre o fluxo:
    if not TWILIO_ACCOUNT_SID or not TWILIO_AUTH_TOKEN or not TWILIO_WHATSAPP_NUMBER:
        current_app.logger.warning("Twilio não configurado (.env). Pulando envio de WhatsApp.")
        return None

    to = _e164_whatsapp(to_phone_e164)  # '+5598...' -> 'whatsapp:+5598...'

    try:
        # use o client global já criado
        msg = twilio_client.messages.create(
            body=body,
            from_=TWILIO_WHATSAPP_NUMBER,
            to=to
        )
        current_app.logger.info("WhatsApp enviado: sid=%s to=%s", msg.sid, to)
        return msg.sid
    except Exception as e:
        current_app.logger.exception("Falha ao enviar WhatsApp para %s", to)
        # propaga erro de forma clara (sem perder stack original)
        raise RuntimeError(f"Falha ao enviar WhatsApp: {e}") from e


def _issue_jwt(seller: Seller) -> str:
    now = datetime.utcnow()
    payload = {
    'sub': str(seller.id),
    'email': seller.email,
    'exp': now + timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES),
    'iat': now,
    'type': 'access'
    }
    return jwt.encode(payload, SECRET_KEY, algorithm=JWT_ALGORITHM)


@bp.route('/register', methods=['POST'])
def register():
    data = request.get_json(force=True)
    required = {'name', 'email', 'phone', 'password'}
    missing = [k for k in required if k not in data or not str(data[k]).strip()]

    if missing:
        return jsonify({'error': f'Campos obrigatórios: {", ".join(missing)}'}), 400


    if Seller.query.filter_by(email=data['email'].strip().lower()).first():
        return jsonify({'error': 'Já existe vendedor(a) com este e-mail.'}), 400


    if Seller.query.filter_by(phone=data['phone'].strip()).first():
        return jsonify({'error': 'Já existe vendedor(a) com este telefone.'}), 400


    code = _rand_code(4)
    expires = datetime.utcnow() + timedelta(minutes=15)


    seller = Seller(
    name=data['name'].strip(),
    email=data['email'].strip().lower(),
    phone=data['phone'].strip(),
    activation_code=code,
    activation_expires_at=expires
    )
    seller.set_password(data['password'])


    db.session.add(seller)
    db.session.commit()


    # Envia o código de ativação
    _send_whatsapp(f'Seu código de ativação: {code}', seller.phone)


    return jsonify({'message': 'Vendedor(a) cadastrado(a). Código de ativação enviado por WhatsApp.'}), 201


@bp.route('/activate', methods=['POST'])
def activate():
    data = request.get_json(force=True)
    phone = (data.get('phone') or '').strip()
    code = (data.get('code') or '').strip()


    if not phone or not code:
        return jsonify({'error': 'Informe phone e code.'}), 400


    seller = Seller.query.filter_by(phone=phone).first()
    if not seller:
        return jsonify({'error': 'Vendedor(a) não encontrado(a).'}), 404


    if seller.activation_code != code:
        return jsonify({'error': 'Código inválido.'}), 400


    if seller.activation_expires_at and datetime.utcnow() > seller.activation_expires_at:
        return jsonify({'error': 'Código expirado.'}), 400

    seller.activation_code = None
    seller.activation_expires_at = None
    db.session.commit()


    return jsonify({'message': 'Conta ativada com sucesso.'}), 200


@bp.route('/resend-activation', methods=['POST'])
def resend_activation():
    data = request.get_json(force=True)
    phone = (data.get('phone') or '').strip()
    if not phone:
        return jsonify({'error': 'Informe phone.'}), 400


    seller = Seller.query.filter_by(phone=phone).first()
    if not seller:
        return jsonify({'error': 'Vendedor(a) não encontrado(a).'}), 404


    code = _rand_code(4)
    seller.activation_code = code
    seller.activation_expires_at = datetime.utcnow() + timedelta(minutes=15)
    db.session.commit()


    _send_whatsapp(f'Seu novo código de ativação: {code}', seller.phone)
    return jsonify({'message': 'Código reenviado.'}), 200


@bp.route('/login', methods=['POST'])
def login():
    data = request.get_json(force=True)
    email = (data.get('email') or '').strip().lower()
    password = (data.get('password') or '').strip()


    seller = Seller.query.filter_by(email=email).first()
    if not seller or not seller.check_password(password):
        return jsonify({'error': 'Credenciais inválidas.'}), 401


    # gera OTP de login (2º fator)
    otp = _rand_code(6)
    seller.login_otp = otp
    seller.login_otp_expires_at = datetime.utcnow() + timedelta(minutes=10)
    db.session.commit()


    _send_whatsapp(f'Seu código de login: {otp}', seller.phone)


    return jsonify({'message': 'OTP enviado por WhatsApp. Use /auth/login/verify.'}), 200


@bp.route('/login/verify', methods=['POST'])
def login_verify():
    data = request.get_json(force=True)
    email = (data.get('email') or '').strip().lower()
    otp = (data.get('code') or '').strip()


    if not email or not otp:
        return jsonify({'error': 'Informe email e code.'}), 400


    seller = Seller.query.filter_by(email=email).first()
    if not seller:
        return jsonify({'error': 'Vendedor(a) não encontrado(a).'}), 404


    if seller.login_otp != otp:
        return jsonify({'error': 'Código inválido.'}), 400


    if seller.login_otp_expires_at and datetime.utcnow() > seller.login_otp_expires_at:
        return jsonify({'error': 'Código expirado.'}), 400


    # limpa OTP e retorna JWT
    seller.login_otp = None
    seller.login_otp_expires_at = None
    db.session.commit()


    token = _issue_jwt(seller)
    return jsonify({'access_token': token, 'token_type': 'bearer', 'expires_in_minutes': ACCESS_TOKEN_EXPIRE_MINUTES}), 200
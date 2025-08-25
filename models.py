from datetime import datetime
from flask_sqlalchemy import SQLAlchemy
from werkzeug.security import generate_password_hash, check_password_hash

#Agora db pode ser inicializado em qualquer parte do código sem precisar recriar o app.
db = SQLAlchemy()

class Seller(db.Model):
    __tablename__ = 'sellers'

    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(100), nullable=False)
    email = db.Column(db.String(100), unique=True, nullable=False)
    phone = db.Column(db.String(15), unique=True, nullable=False)
    password_hash = db.Column(db.String(100), nullable=False)
    activation_code = db.Column(db.String(6), nullable=True)
    activation_expires_at = db.Column(db.DateTime, nullable=True)


    login_otp = db.Column(db.String(6), nullable=True)
    login_otp_expires_at = db.Column(db.DateTime, nullable=True)


    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    updated_at = db.Column(db.DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)


    def set_password(self, raw_password: str):
        self.password_hash = generate_password_hash(raw_password)


    def check_password(self, raw_password: str) -> bool:
        return check_password_hash(self.password_hash, raw_password)
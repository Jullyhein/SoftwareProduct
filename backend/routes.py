from flask import Blueprint, request, jsonify
from models import Product, db, Seller

bp = Blueprint('auth', __name__, url_prefix='/auth')
bp_stock = Blueprint('stock', __name__, url_prefix='/stock')


@bp.route('/register', methods=['POST'])
def register():
    data = request.get_json(force=True)
    required = {'name', 'email', 'password'}
    missing = [k for k in required if not data.get(k)]

    if missing:
        return jsonify({'error': f'Campos obrigatórios: {", ".join(missing)}'}), 400

    if Seller.query.filter_by(email=data['email'].lower()).first():
        return jsonify({'error': 'Já existe vendedor(a) com este e-mail.', 'exists': True}), 409

    seller = Seller(
        name=data['name'],
        email=data['email'].lower()
    )
    seller.set_password(data['password'])

    db.session.add(seller)
    db.session.commit()

    return jsonify({'message': 'Vendedor(a) cadastrado(a) com sucesso.'}), 201


@bp.route('/login', methods=['POST'])
def login():
    data = request.get_json(force=True)
    email = (data.get("email") or "").strip().lower()
    password = (data.get("password") or "").strip()

    seller = Seller.query.filter_by(email=email).first()
    if not seller or not seller.check_password(password):
        return jsonify({"error": "Credenciais inválidas."}), 401

    return jsonify({"message": f"Login realizado com sucesso! Bem-vindo(a), {seller.name}."}), 200


@bp_stock.route('/', methods=['GET'])
def get_products():
    products = Product.query.all()
    return jsonify([p.to_dict() for p in products])

# Buscar produto por ID
@bp_stock.route('/<int:id>', methods=['GET', 'PUT'])
def get_or_update_product(id):
    product = Product.query.get_or_404(id)

    if request.method == 'GET':
        return jsonify(product.to_dict())

    if request.method == 'PUT':
        data = request.json
        product.name = data.get('name', product.name)
        product.description = data.get('description', product.description)
        product.price = data.get('price', product.price)
        product.quantity = data.get('quantity', product.quantity)

        db.session.commit()
        return jsonify(product.to_dict()), 200


# Adicionar produto
@bp_stock.route('/', methods=['POST'])
def add_product():
    data = request.json
    product = Product(
        name=data['name'],
        description=data.get('description', ''),
        price=data['price'],
        quantity=data.get('quantity', 0)
    )
    db.session.add(product)
    db.session.commit()
    return jsonify(product.to_dict()), 201

# Atualizar produto
@bp_stock.route('/<int:id>', methods=['PUT'])
def update_product(id):
    product = Product.query.get_or_404(id)
    data = request.json
    product.name = data.get('name', product.name)
    product.description = data.get('description', product.description)
    product.price = data.get('price', product.price)
    product.quantity = data.get('quantity', product.quantity)
    db.session.commit()
    return jsonify(product.to_dict())

# Deletar produto
@bp_stock.route('/<int:id>', methods=['DELETE'])
def delete_product(id):
    product = Product.query.get_or_404(id)
    db.session.delete(product)
    db.session.commit()
    return jsonify({"message": "Produto deletado"})


@bp_stock.route("/sellers", methods=["GET"])
def listar_colaboradores():
    sellers = Seller.query.all()
    result = [
        {"id": s.id, "name": s.name, "email": s.email}
        for s in sellers
    ]
    return jsonify(result), 200
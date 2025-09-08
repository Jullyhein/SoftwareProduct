import os
from flask import Flask
from dotenv import load_dotenv
from models import db
from flask_cors import CORS
from routes import bp as auth_bp

load_dotenv()


def create_app():
    app = Flask(__name__)
    CORS(app)


    # Config
    app.config['SQLALCHEMY_DATABASE_URI'] = os.getenv('SQLALCHEMY_DATABASE_URI', 'sqlite:///sellers.db')
    app.config['SQLALCHEMY_TRACK_MODIFICATIONS'] = False
    app.config['SECRET_KEY'] = os.getenv('SECRET_KEY', 'change-me')


    db.init_app(app)
    app.register_blueprint(auth_bp)


    @app.route('/')
    def health():
        return {'ok': True}


    with app.app_context():
        db.create_all()


    return app


if __name__ == '__main__':
    app = create_app()
    app.run(debug=True)     
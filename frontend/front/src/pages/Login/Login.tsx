import { useNavigate } from "react-router-dom";
import { useState } from "react";
import "../../App.css";

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
    const navigate = useNavigate();

 const handleSubmit = async (e: { preventDefault: () => void; }) => {
    e.preventDefault();

    const response = await fetch("http://localhost:5000/auth/login", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        email,
        password,
      }),
    });

    if (response.ok) {
      const data = await response.json();
      console.log(data);
      alert("Login realizado com sucesso!");
      navigate("/product/new");
  } else {
      const errorData = await response.json();
      alert(errorData.error || "Erro no login");
  }
  };

  return (
    <>
      <h1>Acesse: </h1>
      <form className="card" onSubmit={handleSubmit}>
        <input
          placeholder="E-mail"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />
        <input
          type="password"
          placeholder="Senha"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />
        <button type="submit">Entrar</button>
      </form>
    </>
  )
}

import { useState } from "react";
import api from "../services/api";

export default function TranslatorHome() {
  const [accountHolder, setAccountHolder] = useState("");
  const [nameOfBank, setNameOfBank] = useState("");
  const [won, setWon] = useState("");

  const sendWithdraw = async () => {
    if (!accountHolder || !nameOfBank || !won) {
      alert("❗ Заполните все поля");
      return;
    }

    try {
      await api.post("/translator/withdrawal", {
        accountHolder,
        nameOfBank,
        won: Number(won)
      });

      alert("✅ Запрос на вывод успешно отправлен");
      setAccountHolder("");
      setNameOfBank("");
      setWon("");
    } catch (e) {
      console.error(e);
      alert("❌ Ошибка при отправке. Проверьте данные.");
    }
  };

  return (
    <div style={{ padding: "30px", maxWidth: "450px" }}>
      <h1>Запросить вывод 💸</h1>

      <label>Имя владельца счёта</label>
      <input
        type="text"
        value={accountHolder}
        onChange={(e) => setAccountHolder(e.target.value)}
        placeholder="Например: Ivan Ivanov"
      />

      <label>Название банка</label>
      <input
        type="text"
        value={nameOfBank}
        onChange={(e) => setNameOfBank(e.target.value)}
        placeholder="Например: KEB Hana Bank"
      />

      <label>Сумма вывода (₩)</label>
      <input
        type="number"
        value={won}
        onChange={(e) => setWon(e.target.value)}
        placeholder="Например: 55000"
      />

      <button
        style={{
          marginTop: "15px",
          padding: "10px",
          width: "100%",
          background: "#066278",
          color: "white",
          borderRadius: "6px",
          border: "none",
          cursor: "pointer",
          fontSize: "17px"
        }}
        onClick={sendWithdraw}
      >
        Отправить запрос
      </button>
    </div>
  );
}
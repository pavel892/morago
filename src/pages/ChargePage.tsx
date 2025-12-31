import { Link, useLocation, useNavigate } from "react-router-dom";
import { useState } from "react";
import "./translator.css";
import AddIcon from "../assets/Avatar.png";
import AdminIcon from "../assets/Admin.png";
import GearIcon from "../assets/Icon-GearSix.png";
import api from "../services/api";

interface LocationState {
  userId?: number;
  depositId?: number;
  username?: string;
  phone?: string;
  balance?: number;
}

type MenuKey = "lists" | "topics";

export default function ChargePage() {
  const [openMenu, setOpenMenu] = useState<{ lists: boolean; topics: boolean }>({
    lists: true,
    topics: true,
  });

  const location = useLocation();
  const navigate = useNavigate();
  const state = location.state as LocationState;

  const userId = state?.userId;
  const depositId = state?.depositId;
  const username = state?.username || "";
  const phone = state?.phone || "";
  const [amount, setAmount] = useState(state?.balance || 0);

  const toggleMenu = (menu: MenuKey) => {
    setOpenMenu((prev) => ({ ...prev, [menu]: !prev[menu] }));
  };

  const handleDepositConfirm = async () => {
  try {
    if (!userId) {
      alert("Не найден ID пользователя");
      return;
    }

    // 1️⃣ получаем список депозитов пользователя
    const res = await api.get(`/admin/deposits`, {
      params: { userId },
    });

    console.log("DEBUG → deposits:", res.data);

    // 2️⃣ берём последний / активный депозит
    const deposit = res.data?.content?.[0] || res.data?.[0];

    if (!deposit?.id) {
      alert("Не найден депозит для подтверждения");
      return;
    }

    const depositId = deposit.id;

    console.log("DEBUG → confirm depositId:", depositId);

    // 3️⃣ подтверждаем депозит
    await api.put(`/admin/deposits/${depositId}`, {
      sum: Number(amount),
    });

    alert("Deposit approved!");
    navigate("/admin/users");

  } catch (e) {
    console.error(e);
    alert("Ошибка подтверждения депозита");
  }
};

  return (
    <div className="page">
      <aside className="sidebar">
        <div className="logo-box">
          <div className="logo">
            <span>m</span><span>o</span><span>r</span><span>a</span><span>g</span><span>o</span>
          </div>
        </div>

        <nav>
          <ul>
            <li>
              <span className="menu-title" onClick={() => toggleMenu("lists")}>
                <span className={`arrow ${openMenu.lists ? "open" : ""}`}></span>
                Lists
              </span>
              {openMenu.lists && (
                <ul>
                  <li><Link to="/admin/users">User</Link></li>
                  <li><Link to="/admin/translatorList">Translator</Link></li>
                </ul>
              )}
              <div className="menu-divider"></div>
            </li>

            <li>
              <span className="menu-title" onClick={() => toggleMenu("topics")}>
                <span className={`arrow ${openMenu.topics ? "open" : ""}`}></span>
                Translation topics
              </span>
              {openMenu.topics && (
                <ul>
                  <li>Themes</li>
                  <li>Categories</li>
                </ul>
              )}
            </li>
          </ul>
        </nav>

        <div className="sidebar-bottom">
          <button className="add-btn">
            <img src={AddIcon} alt="Add" className="icon" />
            Add
          </button>
          <button className="settings-btn">
            <img src={GearIcon} alt="settings" />
          </button>
        </div>
      </aside>

      <main className="content">
        <header className="topbar">
          <div className="admin">
            <img src={AdminIcon} alt="Admin" className="icon" />
            Admin
          </div>
        </header>

        <div className="charge-page">
          <h1 className="page-title">Charge</h1>

          <div className="breadcrumbs3">
            <span className="link">Home</span> /
            <span className="link"> Lists</span> /
            <span className="link"> Users</span> /
            <span className="current"> Charge</span>
          </div>

          <div className="charge-box">
            <div className="form-group">
              <label>User</label>
              <input type="text" value={username} disabled />
            </div>

            <div className="form-group">
              <label>Phone</label>
              <input type="text" value={phone} disabled />
            </div>

            <div className="form-group">
              <label>
                Label
                <small>If the amount is incorrect, specify an arbitrary amount.</small>
              </label>
              <input
                type="number"
                value={amount}
                onChange={(e) => setAmount(Number(e.target.value))}
              />
            </div>

            <div className="form-buttons">
              <button className="back-btn" onClick={() => navigate(-1)}>
                Back
              </button>
              <button className="confirm-btn" onClick={handleDepositConfirm}>
                Deposit Confirm
              </button>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
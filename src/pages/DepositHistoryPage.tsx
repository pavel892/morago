import { useState, useEffect } from "react";
import { Link, useParams, useLocation } from "react-router-dom";
import "./translator.css";
import AddIcon from "../assets/Avatar.png";
import AdminIcon from "../assets/Admin.png";
import api from "../services/api";

type MenuKey = "lists" | "topics";

interface Deposit {
  id: number;
  type: string;
  date: string;
  coins: string;
  status: string;
}

export default function DepositHistoryPage() {
  const { id } = useParams();
  const [openMenu, setOpenMenu] = useState({ lists: true, topics: true });
  const location = useLocation();
  const username = location.state?.username ?? "";

  const [deposits, setDeposits] = useState<Deposit[]>([]);
  const [selectedIds, setSelectedIds] = useState<number[]>([]);
  const [searchTerm, setSearchTerm] = useState("");

  // Пагинация
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 6;
  const [totalPages, setTotalPages] = useState(1);

  const loadDepositHistory = async (page: number) => {
    try {
      const res = await api.get(
        `/admin/deposits/history/${id}?page=${page - 1}&size=${itemsPerPage}`
      );
      const data = res.data;

      const mapped = (data?.content ?? []).map((d: any) => ({
        id: d.id,
        type: "Deposit",
        date: d.date ?? "",
        coins: d.amount ? `${d.amount}` : "0",
        status: d.status ?? "",
      }));

      setDeposits(mapped);
      setTotalPages(data?.totalPages ?? 1);
    } catch (err) {
      console.log("❌ Ошибка API Deposit history", err);
    }
  };

  useEffect(() => {
    loadDepositHistory(currentPage);
  }, [currentPage]);

  const filteredDeposits = deposits.filter(
    (d) =>
      d.type.toLowerCase().includes(searchTerm.toLowerCase()) ||
      d.status.toLowerCase().includes(searchTerm.toLowerCase())
  );

  // ---------- CHECKBOX LOGIC (1 в 1 как в TranslatorListPage) ----------

  // список id
  const allIds = filteredDeposits.map((d) => d.id);

  // верхняя галочка
  const isAllSelected =
    allIds.length > 0 && allIds.every((id) => selectedIds.includes(id));

  const handleSelectAll = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.checked) {
      setSelectedIds(allIds);
    } else {
      setSelectedIds([]);
    }
  };

  // нижняя галочка
  const handleSelectOne = (id: number) => {
    setSelectedIds((prev) =>
      prev.includes(id)
        ? prev.filter((x) => x !== id)
        : [...prev, id]
    );
  };

  return (
    <div className="page">
      {/* Sidebar */}
      <aside className="sidebar">
        <div className="logo-box">
          <div className="logo"><span>m</span><span>o</span><span>r</span><span>a</span><span>g</span><span>o</span></div>
        </div>

        <nav>
          <ul>
            <li>
              <span
                className="menu-title"
                onClick={() =>
                  setOpenMenu((p) => ({ ...p, lists: !p.lists }))
                }
              >
                <span className={`arrow ${openMenu.lists ? "open" : ""}`} /> Lists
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
              <span
                className="menu-title"
                onClick={() =>
                  setOpenMenu((p) => ({ ...p, topics: !p.topics }))
                }
              >
                <span className={`arrow ${openMenu.topics ? "open" : ""}`} /> Translation topics
              </span>
              {openMenu.topics && (
  <ul>
    <li>
      <Link to="/admin/themes">Themes</Link>
    </li>
    <li>
      <Link to="/admin/categories">Categories</Link>
    </li>
  </ul>
)}
            </li>
          </ul>
        </nav>

        <div className="sidebar-bottom">
          <button className="add-btn"><img src={AddIcon} className="icon" /> Add</button>
          <button className="settings-btn">⚙</button>
        </div>
      </aside>

      {/* Content */}
      <main className="content">
        <header className="topbar">
          <div className="admin"><img src={AdminIcon} className="icon" /> Admin</div>
        </header>

        <div className="deposit-history">
          <h1>Deposit history {username ? `[${username}]` : ""}</h1>

          <div className="breadcrumbs4">
            <span className="link">Home</span> /
            <span className="link"> Lists</span> /
            <span className="link"> Translator</span> /
            <span className="current"> Deposit History</span>
          </div>

          <div className="search-box8">
            <input
              type="text"
              placeholder="🔍︎ Search by name or company"
              className="search-input2"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
            <div className="filter-line">
              <select className="filter-select">
                <option>Filter</option>
              </select>
              <select className="action-select">
                <option>Choose action</option>
              </select>
              <button className="apply-btn1">Apply</button>
            </div>
          </div>

          <table className="translator-table">
            <thead>
              <tr>
                <th>
                  <input
                    type="checkbox"
                    checked={isAllSelected}
                    onChange={handleSelectAll}
                  />
                </th>
                <th>Deposit ▼</th>
                <th>Date ▼</th>
                <th>Coins ▼</th>
                <th>Status ▼</th>
              </tr>
            </thead>

            <tbody>
              {filteredDeposits.map((d) => (
                <tr key={d.id}>
                  <td>
                    <input
                      type="checkbox"
                      checked={selectedIds.includes(d.id)}
                      onChange={() => handleSelectOne(d.id)}
                    />
                  </td>
                  <td>{d.type}</td>
                  <td>{d.date}</td>
                  <td>{d.coins}</td>
                  <td>{d.status}</td>
                </tr>
              ))}
            </tbody>
          </table>

          {/* Пагинация */}
          <div className="pagination9">
            <button
              disabled={currentPage === 1}
              onClick={() => setCurrentPage(currentPage - 1)}
            >
              Prev
            </button>

            {Array.from({ length: totalPages }, (_, i) => (
              <button
                key={i}
                className={currentPage === i + 1 ? "active" : ""}
                onClick={() => setCurrentPage(i + 1)}
              >
                {i + 1}
              </button>
            ))}

            <button
              disabled={currentPage === totalPages}
              onClick={() => setCurrentPage(currentPage + 1)}
            >
              Next
            </button>
          </div>
        </div>
      </main>
    </div>
  );
}
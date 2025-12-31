import { useState, useEffect } from "react";
import { Link, useParams, useLocation } from "react-router-dom";
import "./translator.css";
import AddIcon from "../assets/Avatar.png";
import AdminIcon from "../assets/Admin.png";
import api from "../services/api";

type MenuKey = "lists" | "topics";

interface Call {
  id: number;
  call: string;
  date: string;
  duration: string;
  coins: string;
  theme: string;
  withdraw: string;
  rating: number;
}

function StarRating({
  rating,
  onChange,
}: {
  rating: number;
  onChange: (r: number) => void;
}) {
  return (
    <div style={{ cursor: "pointer" }}>
      {[1, 2, 3, 4, 5].map((star) => (
        <span
          key={star}
          onClick={() => onChange(star)}
          style={{
            color: star <= rating ? "gold" : "lightgray",
            fontSize: "20px",
          }}
        >
          ★
        </span>
      ))}
    </div>
  );
}

export default function CallHistoryPage() {
  const { id } = useParams();
  const [openMenu, setOpenMenu] = useState({ lists: true, topics: true });
  const location = useLocation();
  const username = location.state?.username ?? "";

  const [calls, setCalls] = useState<Call[]>([]);
  const [selectedIds, setSelectedIds] = useState<number[]>([]);
  const [searchTerm, setSearchTerm] = useState("");

  // пагинация
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 6;
  const [totalPages, setTotalPages] = useState(1);

  const loadCallHistory = async (page: number) => {
    try {
      const res = await api.get(
        `/admin/calls/history/${id}?page=${page - 1}&size=${itemsPerPage}`
      );
      const data = res.data;

      const mapped = (data?.content ?? []).map((c: any) => ({
        id: c.id,
        call: c.name ?? c.phone ?? "—",
        date: c.date ?? "",
        duration: c.duration ?? "",
        coins: c.coins ? `${c.coins}` : "0",
        theme: c.theme ?? "",
        withdraw: c.hasRequest ? "Request" : "None",
        rating: Number(c.rating) || 0,
      }));

      setCalls(mapped);
      setTotalPages(data?.totalPages ?? 1);
    } catch (err) {
      console.log("❌ Ошибка API Call history", err);
    }
  };

  useEffect(() => {
    loadCallHistory(currentPage);
  }, [currentPage]);

  const filteredCalls = calls.filter(
    (c) =>
      c.call.toLowerCase().includes(searchTerm.toLowerCase()) ||
      c.theme.toLowerCase().includes(searchTerm.toLowerCase())
  );

 const allIds = filteredCalls.map((c) => c.id);

const isAllSelected =
  allIds.length > 0 && allIds.every((id) => selectedIds.includes(id));

const handleSelectAll = (e: React.ChangeEvent<HTMLInputElement>) => {
  if (e.target.checked) {
    setSelectedIds(allIds);   
  } else {
    setSelectedIds([]);      
  }
};

// нижняя галочка — выбирает/отменяет одного
const handleSelectOne = (id: number) => {
  setSelectedIds((prev) =>
    prev.includes(id)
      ? prev.filter((x) => x !== id) 
      : [...prev, id]             
  );
};

  // ------------ RATING LOGIC ------------

  const handleRate = async (callId: number, newRating: number) => {
  // ⭐ Если кликаем по той же звезде — рейтинг сбрасывается в 0
  const final = calls.find(c => c.id === callId)?.rating === newRating ? 0 : newRating;

  // Локальное обновление
  setCalls(prev =>
    prev.map(c =>
      c.id === callId ? { ...c, rating: final } : c
    )
  );

  // Отправляем на сервер
  try {
    await api.post(`/admin/calls/${callId}/rating`, {
      rating: final,
    });
  } catch (err) {
    console.error("Ошибка сохранения рейтинга", err);
  }
};

  return (
    <div className="page">
      {/* Sidebar */}
      <aside className="sidebar">
        <div className="logo-box">
          <div className="logo">
            <span>m</span><span>o</span><span>r</span><span>a</span><span>g</span><span>o</span>
          </div>
        </div>

        <nav>
          <ul>
            <li>
              <span className="menu-title" onClick={() => setOpenMenu((p) => ({ ...p, lists: !p.lists }))}>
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
              <span className="menu-title" onClick={() => setOpenMenu((p) => ({ ...p, topics: !p.topics }))}>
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
          <button className="add-btn">
            <img src={AddIcon} className="icon" /> Add
          </button>
          <button className="settings-btn">⚙</button>
        </div>
      </aside>

      {/* Content */}
      <main className="content">
        <header className="topbar">
          <div className="admin">
            <img src={AdminIcon} className="icon" /> Admin
          </div>
        </header>

        <div className="call-history">
          <h1>
            Call history {username ? `[${username}]` : ""}
          </h1>

          <div className="breadcrumbs4">
            <span className="link">Home</span> /
            <span className="link"> Lists</span> /
            <span className="link"> Translator</span> /
            <span className="current"> History</span>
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
                <th>Call ▼</th>
                <th>Date ▼</th>
                <th>Duration ▼</th>
                <th>Coins ▼</th>
                <th>Theme ▼</th>
                <th>Withdraw request ▼</th>
                <th>Rating ▼</th>
              </tr>
            </thead>

            <tbody>
              {filteredCalls.map((c) => (
                <tr key={c.id}>
                  <td>
                    <input
                      type="checkbox"
                      checked={selectedIds.includes(c.id)}
                      onChange={() => handleSelectOne(c.id)}
                    />
                  </td>
                  <td>{c.call}</td>
                  <td>{c.date}</td>
                  <td>{c.duration}</td>
                  <td>{c.coins}</td>
                  <td>{c.theme}</td>
                  <td>{c.withdraw}</td>
                  <td>
                    <StarRating
                      rating={c.rating}
                      onChange={(r) => handleRate(c.id, r)}
                    />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          <div className="pagination8">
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
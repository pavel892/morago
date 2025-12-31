import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import "./translator.css";
import AddIcon from "../assets/Avatar.png";
import AdminIcon from "../assets/Admin.png";
import DollarIcon from "../assets/dollar.png";
import RightIcon from "../assets/Right icon.png";
import DefaultAvatar from "../assets/DefaultAvatar.jpg";

import api from "../services/api";
import { approveUserDeposit } from "../api/admin";

interface User {
  id: number;
  name: string;
  phone: string;
  balance: number;
  depositRequest: string;
  avatar?: string;
}

type MenuKey = "lists" | "topics";

export default function UserListPage() {
  const [search, setSearch] = useState<string>("");
  const [openMenu, setOpenMenu] = useState<{ lists: boolean; topics: boolean }>({
    lists: true,
    topics: true,
  });

  const [selectedIds, setSelectedIds] = useState<number[]>([]);
  const [showProfile, setShowProfile] = useState(false);
  const [selectedUser, setSelectedUser] = useState<User | null>(null);

  // ✅ Пагинация через API
  const [users, setUsers] = useState<User[]>([]);
  const [currentPage, setCurrentPage] = useState<number>(1);
  const itemsPerPage: number = 10;
  const [totalPages, setTotalPages] = useState<number>(1);

  // ✅ Загружаем пользователей С УЧЁТОМ ПАГИНАЦИИ
  const loadUsers = async (page: number) => {
    try {
      const res = await api.get(`/admin/users?page=${page - 1}&size=${itemsPerPage}`);
      const data = res.data;

      const mapped: User[] = (data?.content || []).map((u: any) => ({
        id: u.id,
        name: u.name,
        phone: u.phone,
        balance: u.coins,
        depositRequest: u.depositStatus,
        avatar: u.avatarUrl
      }));

      setUsers(mapped);
      setTotalPages(data?.totalPages ?? 1);
    } catch (err) {
      console.log("Ошибка при загрузке пользователей:", err);
      setUsers([]);
      setTotalPages(1);
    }
  };

  useEffect(() => {
    loadUsers(currentPage);
  }, [currentPage]);

  // Фильтр поиска (по текущей странице)
  const visibleUsers = users.filter((u) =>
    u.name.toLowerCase().includes(search.toLowerCase())
  );

  const toggleMenu = (menu: MenuKey) => {
    setOpenMenu((prev) => ({ ...prev, [menu]: !prev[menu] }));
  };

  const handleSelectAll = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.checked) {
      setSelectedIds(visibleUsers.map((u) => u.id));
    } else {
      setSelectedIds([]);
    }
  };

  const handleSelectOne = (id: number) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((i) => i !== id) : [...prev, id]
    );
  };

  return (
    <div className="page">
      {/* Sidebar */}
      <aside className="sidebar">
        <div className="logo-box">
          <div className="logo" aria-label="morago logo">
            <span>m</span><span>o</span><span>r</span><span>a</span><span>g</span><span>o</span>
          </div>
        </div>
        <nav>
          <ul>
            <li>
              <span className="menu-title" onClick={() => toggleMenu("lists")} style={{ cursor: "pointer" }}>
                <span className={`arrow ${openMenu.lists ? "open" : ""}`}></span>
                Lists
              </span>
              {openMenu.lists && (
                <ul>
                  <li className="active"><Link to="/admin/users">User</Link></li>
                  <li><Link to="/admin/translatorList">Translator</Link></li>
                </ul>
              )}
            </li>

            <li>
              <span className="menu-title topics-title" onClick={() => toggleMenu("topics")} style={{ cursor: "pointer" }}>
                <span className={`arrow ${openMenu.topics ? "open" : ""}`}></span>
                Translation topics
              </span>
              {openMenu.topics && (
                <ul>
                  <li><Link to="/admin/themes">Themes</Link></li>
                  <li><Link to="/admin/categories">Categories</Link></li>
                </ul>
              )}
            </li>
          </ul>
        </nav>

        <div className="sidebar-bottom">
          <Link to="/admin/users/edit">
            <button className="add-btn">
              <img src={AddIcon} alt="Add" className="icon" />
              Add
            </button>
          </Link>
          <button className="settings-btn">⚙</button>
        </div>
      </aside>

      {/* Main */}
      <main className="content">
        <header className="topbar">
          <div className="admin">
            <img src={AdminIcon} alt="Admin" className="icon" />
            Admin
          </div>
        </header>

        {/* User List */}
        <div className="user-list">
          <div className="header-row8">
            <h1>Users list</h1>

            <div className="search-box3">
              <input
                type="text"
                placeholder="🔍︎ Search by name"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="search-input2"
              />
            </div>
          </div>

          <table className="translator-table">
            <thead>
              <tr>
                <th><input type="checkbox" onChange={handleSelectAll} checked={selectedIds.length === visibleUsers.length && visibleUsers.length > 0} /></th>
                <th>Name ▼</th>
                <th>Phone ▼</th>
                <th>Balance ▼</th>
                <th>Deposit request ▼</th>
                <th>Call ▼</th>
                <th>Deposit ▼</th>
                <th></th>
              </tr>
            </thead>

            <tbody>
              {visibleUsers.map((u) => (
                <tr key={u.id}>
                  <td><input type="checkbox" checked={selectedIds.includes(u.id)} onChange={() => handleSelectOne(u.id)} /></td>
                  <td>{u.name}</td>
                  <td>{u.phone}</td>
                  <td>{u.balance}</td>

                  <td>
                    {u.depositRequest === "Request" ? (
                      <button
                        className="request-btn"
                        onClick={async () => {
                          await approveUserDeposit(u.id);
                          await loadUsers(currentPage);
                          alert("✅ Deposit Approved");
                        }}
                      >
                        Request ➤
                      </button>
                    ) : u.depositRequest}
                  </td>

                  <td><Link to="/admin/users/call-history" state={{ username: u.name }} className="link-btn">View ➤</Link></td>
                  <td><Link to="/admin/depositHistory" state={{ username: u.name }} className="link-btn">View ➤</Link></td>

                  <td><button className="link-btn" onClick={() => { setSelectedUser(u); setShowProfile(true); }}>👁</button></td>
                </tr>
              ))}
            </tbody>
          </table>

          {/* ✅ Пагинация */}
          <div className="pagination">
            <button onClick={() => setCurrentPage((p) => Math.max(p - 1, 1))} disabled={currentPage === 1}>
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

            <button onClick={() => setCurrentPage((p) => Math.min(p + 1, totalPages))} disabled={currentPage === totalPages}>
              Next
            </button>
          </div>
        </div>

        {/* Profile Modal */}
        {showProfile && selectedUser && (
          <div className="modal-overlay">
            <div className="modal">
              <button className="modal-close" onClick={() => setShowProfile(false)}>✖</button>

              <div className="modal-top">
                <img
                  src={selectedUser.avatar && selectedUser.avatar.trim() !== "" ? selectedUser.avatar : DefaultAvatar}
                  alt={selectedUser.name}
                  className="profile-img"
                />

                <div className="modal-actions">
                  <Link to="/admin/users/edit" state={{ username: selectedUser.name, phone: selectedUser.phone, balance: selectedUser.balance }}>
                    <button className="btn-action">
                      Edit account
                      <span className="icon-arrow"><img src={RightIcon} alt="arrow" /></span>
                    </button>
                  </Link>
                </div>
              </div>

              <div className="modal-body">
                <div className="modal-left"><h3>{selectedUser.name}</h3></div>
                <div className="modal-right">
                  <p><b>Phone:</b> {selectedUser.phone}</p>
                  <p><b>Coins:</b> {selectedUser.balance}</p>
                </div>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
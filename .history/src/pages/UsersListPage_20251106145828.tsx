import { useState } from "react";
import { Link } from "react-router-dom";
import "./translator.css";
import AddIcon from "../assets/Avatar.png";
import AdminIcon from "../assets/Admin.png";
import DollarIcon from "../assets/dollar.png";
import RightIcon from "../assets/Right icon.png";
import DefaultAvatar from "../assets/DefaultAvatar.jpg";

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

  const [currentPage, setCurrentPage] = useState<number>(1);
  const itemsPerPage: number = 2;

  const [users] = useState<User[]>([
    { id: 1, name: "Name 1", phone: "010 1234 56 78", balance: 1000, depositRequest: "Request" },
    { id: 2, name: "Name 2", phone: "010 3333 44 55", balance: 500, depositRequest: "None" },
    { id: 3, name: "Name 3", phone: "010 9999 88 77", balance: 2000, depositRequest: "None" },
  ]);

  const totalPages: number = Math.ceil(users.length / itemsPerPage);
  const startIndex: number = (currentPage - 1) * itemsPerPage;
  const endIndex: number = startIndex + itemsPerPage;
  const currentUsers: User[] = users
    .filter((u) => u.name.toLowerCase().includes(search.toLowerCase()))
    .slice(startIndex, endIndex);

  const toggleMenu = (menu: MenuKey) => {
    setOpenMenu((prev) => ({ ...prev, [menu]: !prev[menu] }));
  };

  const handleSelectAll = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.checked) {
      setSelectedIds(users.map((u) => u.id));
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
            <span>m</span><span>o</span><span>r</span>
            <span>a</span><span>g</span><span>o</span>
          </div>
        </div>
        <nav>
          <ul>
            {/* Lists */}
            <li>
              <span
                className="menu-title"
                onClick={() => toggleMenu("lists")}
                style={{ cursor: "pointer" }}
              >
                <span className={`arrow ${openMenu.lists ? "open" : ""}`}></span>
                Lists
              </span>
              {openMenu.lists && (
                <ul>
                  <li className="active">
                    <Link to="/admin/users">User</Link>
                  </li>
                  <li className="translator-item">
                    <Link to="/admin/translatorList">Translator</Link>
                    </li>
                </ul>
              )}
            </li>

            {/* Translation topics */}
            <li>
              <span
              className="menu-title topics-title"
              onClick={() => toggleMenu("topics")}
              style={{ cursor: "pointer" }}
              >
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

      {/* Content */}
      <main className="content">
        <header className="topbar">
          <div className="admin">
            <img src={AdminIcon} alt="Admin" className="icon" />
            Admin
          </div>
        </header>

        <div className="user-list">
          <div className="header-row2">
            <h1>Users list</h1>
            <div className="search-box">
              <input
                type="text"
                placeholder="🔍︎ Search by name or company"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="search-input2"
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
          </div>

          <div className="breadcrumbs2">
            <span className="link">Home</span> / <span className="link"> Lists</span> /
            <span className="current"> Users</span>
          </div>

          <table className="translator-table">
            <thead>
              <tr>
                <th>
                  <input
                    type="checkbox"
                    onChange={handleSelectAll}
                    checked={selectedIds.length === users.length}
                  />
                </th>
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
              {users
                .filter((u) => u.name.toLowerCase().includes(search.toLowerCase()))
                .map((u) => (
                  <tr key={u.id}>
                    <td>
                      <input
                        type="checkbox"
                        checked={selectedIds.includes(u.id)}
                        onChange={() => handleSelectOne(u.id)}
                      />
                    </td>
                    <td>{u.name}</td>
                    <td>{u.phone}</td>
                    <td>{u.balance}</td>
                    <td>
                      {u.depositRequest === "Request" ? (
                        <Link to="/admin/users/charge" className="request-btn">
                          Request ➤
                        </Link>
                      ) : (
                        u.depositRequest
                      )}
                    </td>
                    <td>
                      <Link to="/admin/users/call-history" state={{ username: u.name }} className="link-btn">
                        View ➤
                      </Link>
                    </td>
                    <td>
                      <Link to="/admin/depositHistory" state={{ username: u.name }} className="link-btn">
                        View ➤
                      </Link>
                    </td>
                    <td>
                      <button
                        className="link-btn"
                        onClick={() => {
                          setSelectedUser(u);
                          setShowProfile(true);
                        }}
                      >
                        👁
                      </button>
                    </td>
                  </tr>
                ))}
            </tbody>
          </table>

          <div className="pagination">
              <button onClick={() => setCurrentPage((p) => Math.max(p - 1, 1))} disabled={currentPage === 1}>Prev</button>
              {Array.from({ length: totalPages }, (_, i) => (
                <button key={i + 1} className={currentPage === i + 1 ? "active" : ""} onClick={() => setCurrentPage(i + 1)}>{i + 1}</button>
              ))}
              <button onClick={() => setCurrentPage((p) => Math.min(p + 1, totalPages))} disabled={currentPage === totalPages}>Next</button>
            </div>
          </div>

        {/* Modal Profile */}
        {showProfile && selectedUser && (
          <div className="modal-overlay">
            <div className="modal">
              <button className="modal-close" onClick={() => setShowProfile(false)}>✖</button>

              <div className="modal-top">
                <img
                    src={
                    selectedUser.avatar && selectedUser.avatar.trim() !== ""
                      ? selectedUser.avatar
                      : DefaultAvatar
                  }
                  alt={selectedUser.name}
                  className="profile-img"
                />
                <div className="modal-actions">
                  {/* Edit account → теперь это Link */}
                  <Link
                    to="/admin/users/edit"
                    state={{
                      username: selectedUser.name,
                      phone: selectedUser.phone,
                      balance: selectedUser.balance,
                    }}
                  >
                    <button className="btn-action">
                      Edit account
                      <span className="icon-arrow">
                        <img src={RightIcon} alt="arrow" />
                      </span>
                    </button>
                  </Link>
                </div>
              </div>

              <div className="modal-body">
                <div className="modal-left">
                  <h3>{selectedUser.name}</h3>
                </div>
                <div className="modal-right">
                  <p><b>Phone:</b> {selectedUser.phone}</p>
                  <p><b>Email:</b> useremail@mail.com</p>
                  <p><b>Coins:</b> {selectedUser.balance}</p>

                  {/* Charge */}
                  <Link
                    to="/admin/users/charge"
                    state={{
                      username: selectedUser.name,
                      phone: selectedUser.phone,
                      balance: selectedUser.balance,
                    }}
                  >
                    <button className="btn-charge">
                      <span className="icon-circle">
                        <img src={DollarIcon} alt="dollar" />
                      </span>
                      Charge
                      <span className="icon-arrow">
                        <img src={RightIcon} alt="arrow" />
                      </span>
                    </button>
                  </Link>
                </div>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
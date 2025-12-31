import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import "./translator.css";
import AddIcon from "../assets/Avatar.png";
import AdminIcon from "../assets/Admin.png";
import DollarIcon from "../assets/dollar.png";
import RightIcon from "../assets/Right icon.png";
import DefaultAvatar from "../assets/DefaultAvatar.jpg";
import GearIcon from "../assets/Icon-GearSix.png";

import api from "../services/api";

type SortKey =
  | "name"
  | "phone"
  | "balance"
  | "deposit request"
  | "call"
  | "deposit";

interface User {
  id: number;
  name: string;
  phone: string;
  balance: number;
  depositRequest: string;
  depositId?: number;
  avatar?: string;
  email?: string;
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
  const [userLoading, setUserLoading] = useState(false);

  const [users, setUsers] = useState<User[]>([]);
  const [currentPage, setCurrentPage] = useState<number>(1);
  const itemsPerPage: number = 3;
  const [totalPages, setTotalPages] = useState<number>(1);

  const navigate = useNavigate();

  const loadUsers = async (page: number) => {
    try {
      const res = await api.get(`/admin/users?page=${page - 1}&size=${itemsPerPage}`);
      const data = res.data;

      const list: User[] = (data?.content ?? []).map((u: any) => {
        const first = u.firstName ?? u.firstname ?? "";
        const last = u.lastName ?? u.lastname ?? "";
        const joined = [first, last].filter(Boolean).join(" ").trim();

        const rawName = u.name ?? joined ?? "";
        const phone = u.phone ?? u.phoneNumber ?? "";
        const coins = u.coins ?? u.balance ?? 0;
        const hasReq = u.depositStatus ?? u.hasDepositRequest;

        const depositId =
  u.depositId ??
  u.requestId ??
  u.depositRequestId ??
  null;

        return {
          id: u.id,
          name: String(rawName || phone || "User").trim(),
          phone: String(phone || "").trim(),
          balance: Number(coins || 0),
          depositRequest:
            hasReq === true || hasReq === "Request" ? "Request" : (hasReq || "None"),
            depositId: u.depositId ?? null,
          avatar: u.avatarUrl,
          email: "", 
        } as User;
      });

      setUsers(list);
      setTotalPages(data?.totalPages ?? 1);
    } catch (err) {
      console.error("Ошибка загрузки пользователей", err);
      setUsers([]);
      setTotalPages(1);
    }
  };

  useEffect(() => {
    loadUsers(currentPage);
  }, [currentPage]);

  const query = (search ?? "").toLowerCase();
  const visibleUsers = users.filter((u) => {
    const n = (u?.name ?? "").toLowerCase();
    const p = (u?.phone ?? "").toLowerCase();
    return n.includes(query) || p.includes(query);
  });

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

  const fetchUserDetails = async (id: number) => {
    try {
      setUserLoading(true);
      const res = await api.get(`/admin/user/${id}`);
      const u = res.data;

      setSelectedUser((prev) => ({
        ...prev!,
        email:
          u.email ??
          u.userEmail ??
          u.mail ??
          u.emailAddress ??
          u.username ??
          "",
      }));
    } catch (err) {
      console.error("Ошибка загрузки профиля", err);
    } finally {
      setUserLoading(false);
    }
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
              <span className="menu-title" onClick={() => toggleMenu("lists")}>
                <span className={`arrow ${openMenu.lists ? "open" : ""}`}></span>
                Lists
              </span>
              {openMenu.lists && (
                <ul>
                  <li className="active"><Link to="/admin/users">User</Link></li>
                  <li><Link to="/admin/translatorList">Translator</Link></li>
                </ul>
              )}
              <div className="menu-divider"></div>
            </li>

            <li>
              <span className="menu-title topics-title" onClick={() => toggleMenu("topics")}>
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
          <button className="settings-btn">
            <img src={GearIcon} alt="settings" />
          </button>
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

        <div className="user-list">
          <div className="header-row8">
            <h1>Users list</h1>

            <div className="search-box3">
              <input
                type="text"
                placeholder="🔍︎ Search by name or phone"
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
            <span className="link">Home</span> / <span className="link"> Lists</span> / <span className="current"> Users</span>
          </div>

          <table className="translator-table">
            <thead>
              <tr>
                <th>
                  <input
                    type="checkbox"
                    onChange={handleSelectAll}
                    checked={visibleUsers.length > 0 && selectedIds.length === visibleUsers.length}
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
              {visibleUsers.map((u) => (
                <tr key={u.id}>
                  <td>
                    <input
                      type="checkbox"
                      checked={selectedIds.includes(u.id)}
                      onChange={() => handleSelectOne(u.id)}
                    />
                  </td>

                  <td>{u.name || "—"}</td>
                  <td>{u.phone || "—"}</td>
                  <td>{Number.isFinite(u.balance) ? u.balance : 0}</td>

                  <td>
                    {u.depositRequest === "Request" ? (
                      <button
                        className="request-btn"
                        onClick={() =>
  navigate("/admin/users/charge", {
    state: {
      userId: u.id,       
      depositId: u.depositId,
      username: u.name,
      phone: u.phone,
      balance: u.balance,
    },
  })
}
                      >
                        Request ➤
                      </button>
                    ) : "None"}
                  </td>

                  <td>
                    <Link to={`/admin/users/call-history/${u.id}`} state={{ username: u.name }} className="link-btn">
                    View ➤
                    </Link>
                  </td>

                  <td>
                    <Link to={`/admin/deposit-history/${u.id}`} state={{ username: u.name }} className="link-btn">
                      View ➤
                    </Link>
                  </td>

                  <td>
                    <button
                      className="link-btn"
                      onClick={() => {
                        setSelectedUser(u);
                        setShowProfile(true);
                        fetchUserDetails(u.id); 
                      }}
                    >
                      👁
                    </button>
                  </td>
                </tr>
              ))}

              {visibleUsers.length === 0 && (
                <tr>
                  <td colSpan={8} style={{ textAlign: "center", padding: 16 }}>
                    No users on this page
                  </td>
                </tr>
              )}
            </tbody>
          </table>

          <div className="paginationz">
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
                  <p><b>Phone:</b> {selectedUser.phone || "—"}</p>
                  <p><b>Email:</b> {userLoading ? "Loading..." : (selectedUser.email || "—")}</p>
                  <p><b>Coins:</b> {Number.isFinite(selectedUser.balance) ? selectedUser.balance : 0}</p>

                  <Link
  to="/admin/users/charge"
  state={{
    userId: selectedUser.id,
    depositId: selectedUser.depositId,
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
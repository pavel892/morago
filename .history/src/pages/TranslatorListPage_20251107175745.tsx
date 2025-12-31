import { useState, useRef, useEffect } from "react";
import { Link } from "react-router-dom";
import "./translator.css";
import AddIcon from "../assets/Avatar.png";
import AdminIcon from "../assets/Admin.png";
import ArrowRight from "../assets/arrow-right.png";
import GearIcon from "../assets/Icon-GearSix.png";
import DefaultAvatar from "../assets/DefaultAvatar.jpg";

// ✅ API
import api from "../services/api";
import { approveWithdrawal } from "../api/admin";

// ================== Dropdown ==================
function DropdownMultiSelect({
  label,
  options,
  selected,
  onChange,
}: {
  label: string;
  options: string[];
  selected: string[];
  onChange: (values: string[]) => void;
}) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (ref.current && !ref.current.contains(event.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const toggleOption = (option: string) => {
    if (selected.includes(option)) {
      onChange(selected.filter((o) => o !== option));
    } else {
      onChange([...selected, option]);
    }
  };

  const selectAll = () => {
    if (selected.length === options.length) {
      onChange([]);
    } else {
      onChange(options);
    }
  };

  return (
    <div className="dropdown-multiselect" ref={ref}>
      <label>{label}</label>
      <div className="dropdown-header" onClick={() => setOpen(!open)}>
        {selected.length > 0 ? selected.join(", ") : label}
        <span>▼</span>
      </div>
      {open && (
        <div className="dropdown-menu">
          <label>
            <input
              type="checkbox"
              checked={selected.length === options.length}
              onChange={selectAll}
            />
            Select all
          </label>
          {options.map((opt) => (
            <label key={opt}>
              <input
                type="checkbox"
                checked={selected.includes(opt)}
                onChange={() => toggleOption(opt)}
              />
              {opt}
            </label>
          ))}
        </div>
      )}
    </div>
  );
}

// ================== Типы ==================
interface Translator {
  id: number;
  firstName: string;
  lastName: string;
  phone: string;
  email: string;
  levelOfKorean: number;
  hasWithdrawalRequest: boolean;

  // необязательные поля, если есть в ответе (для Withdraw/Profile)
  bankName?: string;
  bankAccount?: string;
  withdrawAmount?: number;
  avatarUrl?: string;
  topikLevel?: number | string;
  status?: string;
}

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

interface Withdraw {
  id: number;
  withdraw: string;
  date: string;
  coins: string;
  status: string;
}

type MenuKey = "lists" | "topics";

// ================== Компонент ==================
export default function TranslatorListPage() {
  const [search, setSearch] = useState<string>("");

  const [openMenu, setOpenMenu] = useState<{ lists: boolean; topics: boolean }>({
    lists: true,
    topics: true,
  });

  const [showWithdraw, setShowWithdraw] = useState<boolean>(false);
  const [showCallHistory, setShowCallHistory] = useState<boolean>(false);
  const [showWithdrawHistory, setShowWithdrawHistory] = useState<boolean>(false);
  const [showProfile, setShowProfile] = useState<boolean>(false);
  const [showEditAccount, setShowEditAccount] = useState<boolean>(false);

  const [selectedTranslator, setSelectedTranslator] = useState<Translator | null>(null);

  const [avatarPreview, setAvatarPreview] = useState<string>(DefaultAvatar);
  const [avatarFile, setAvatarFile] = useState<File | null>(null);

  const [topik, setTopik] = useState<string[]>([]);
  const [languages, setLanguages] = useState<string[]>([]);
  const [themes, setThemes] = useState<string[]>([]);

  const [selectedIds, setSelectedIds] = useState<number[]>([]);

  // ====== ПАГИНАЦИЯ через API ======
  const [translators, setTranslators] = useState<Translator[]>([]);
  const [currentPage, setCurrentPage] = useState<number>(1); // UI 1-based
  const itemsPerPage: number = 10; // Сколько строк на странице
  const [totalPages, setTotalPages] = useState<number>(1);

  // Загрузка переводчиков с бекенда
  const loadTranslators = async (page: number) => {
    try {
      // бек часто 0-based: page-1
      const res = await api.get(`/admin/translators?page=${page - 1}&size=${itemsPerPage}`);
      const data = res.data;

      // ожидаем page-ответ вида { content, totalPages, totalElements ... }
      const list: Translator[] = (data?.content || []).map((t: any) => ({
        id: t.id,
        firstName: t.firstName ?? t.firstname ?? "",
        lastName: t.lastName ?? t.lastname ?? "",
        phone: t.phone ?? "",
        email: t.email ?? "",
        levelOfKorean: t.levelOfKorean ?? t.topikLevel ?? 0,
        hasWithdrawalRequest: !!t.hasWithdrawalRequest,

        bankName: t.bankName,
        bankAccount: t.bankAccount,
        withdrawAmount: t.withdrawAmount,
        avatarUrl: t.avatarUrl,
        topikLevel: t.topikLevel,
        status: t.status,
      }));

      setTranslators(list);
      setTotalPages(data?.totalPages ?? 1);
    } catch (error) {
      console.error("Ошибка при загрузке переводчиков", error);
      setTranslators([]);
      setTotalPages(1);
    }
  };

  useEffect(() => {
    loadTranslators(currentPage);
  }, [currentPage]);

  // ====== Поиск (по текущей странице) ======
  const visibleTranslators = translators.filter((t) =>
    `${t.firstName} ${t.lastName}`.toLowerCase().includes(search.toLowerCase())
  );

  const handleSelectAll = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.checked) {
      setSelectedIds(visibleTranslators.map((t) => t.id));
    } else {
      setSelectedIds([]);
    }
  };

  const handleSelectOne = (id: number) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((i) => i !== id) : [...prev, id]
    );
  };

  const toggleMenu = (menu: MenuKey) => {
    setOpenMenu((prev) => ({ ...prev, [menu]: !prev[menu] }));
  };

  const handleAvatarChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setAvatarFile(file);

    const reader = new FileReader();
    reader.onload = () => {
      if (reader.result) setAvatarPreview(String(reader.result));
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    console.log("Сохраняем переводчика с аватаркой:", avatarFile);
    setShowEditAccount(false);
  };

  // ================== DEMO данные для Call/Withdraw history (оставил как было) ==================
  const [calls, setCalls] = useState<Call[]>([
    {
      id: 1,
      call: "Name or Phone",
      date: "27 December 2022 18:00",
      duration: "13 min",
      coins: "+1300",
      theme: "Real estate agency…",
      withdraw: "None",
      rating: 4,
    },
    {
      id: 2,
      call: "010 1234 56 78",
      date: "15 February 2023 18:10",
      duration: "30 min",
      coins: "+3000",
      theme: "Banking questions…",
      withdraw: "None",
      rating: 4,
    },
  ]);

  const filteredCalls = calls.filter(
    (c) =>
      c.call.toLowerCase().includes(search.toLowerCase()) ||
      c.theme.toLowerCase().includes(search.toLowerCase()) ||
      c.date.toLowerCase().includes(search.toLowerCase()) ||
      c.duration.toLowerCase().includes(search.toLowerCase()) ||
      c.coins.toLowerCase().includes(search.toLowerCase())
  );

  const [withdraws] = useState<Withdraw[]>([
    { id: 1, withdraw: "Withdraw", date: "2022.12.27 17:43", coins: "-300.000", status: "Transfer completed" },
    { id: 2, withdraw: "Withdraw", date: "2022.12.31 20:43", coins: "-40.000", status: "Transfer completed" },
  ]);

  const filteredWithdraws = withdraws.filter(
    (w) =>
      w.withdraw.toLowerCase().includes(search.toLowerCase()) ||
      w.date.toLowerCase().includes(search.toLowerCase()) ||
      w.coins.toLowerCase().includes(search.toLowerCase()) ||
      w.status.toLowerCase().includes(search.toLowerCase())
  );

  const handleRatingChange = (callId: number, newRating: number) => {
    setCalls((prevCalls) =>
      prevCalls.map((c) => (c.id === callId ? { ...c, rating: newRating } : c))
    );
  };

  const fullName = (t?: Translator | null) =>
    t ? `${t.firstName ?? ""} ${t.lastName ?? ""}`.trim() : "";

  // ================== JSX ==================
  return (
    <div className="page">
      {/* Sidebar */}
      <aside className="sidebar">
        <div className="logo-box">
          <div className="logo" aria-label="morago logo">
            <span>m</span>
            <span>o</span>
            <span>r</span>
            <span>a</span>
            <span>g</span>
            <span>o</span>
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
                  <li>
                    <Link to="/admin/users">User</Link>
                  </li>
                  <li
                    className="active"
                    onClick={() => {
                      setShowWithdraw(false);
                      setShowCallHistory(false);
                      setShowWithdrawHistory(false);
                      setShowEditAccount(false);
                      setShowProfile(false);
                    }}
                    style={{ cursor: "pointer" }}
                  >
                    Translator
                  </li>
                  <li
                    style={{
                      borderTop: "1px solid #ddd",
                      width: "200%",
                      marginLeft: "-50px",
                      marginTop: "20px",
                    }}
                  ></li>
                </ul>
              )}
            </li>

            <li>
              <span className="menu-title" onClick={() => toggleMenu("topics")}>
                <span className={`arrow ${openMenu.topics ? "open" : ""}`}></span>
                Translation topics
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
          <button
            className="add-btn"
            onClick={() => {
              setShowWithdraw(false);
              setShowCallHistory(false);
              setShowWithdrawHistory(false);
              setShowProfile(false);
              setShowEditAccount(true);
            }}
          >
            <img src={AddIcon} alt="Add" className="icon" />
            Add
          </button>
          <button className="settings-btn">⚙</button>
        </div>
      </aside>

      {/* Main content */}
      <main className="content">
        <header className="topbar">
          <div className="admin">
            <img src={AdminIcon} alt="Admin" className="icon" />
            Admin
          </div>
        </header>

        {/* --- Translator list --- */}
        {!showWithdraw && !showCallHistory && !showWithdrawHistory && !showEditAccount && (
          <div className="translator-list">
            <div className="header-row">
              <h1>Translators list</h1>
              <div className="search-box">
                <input
                  type="text"
                  placeholder="🔍︎ Search by name or company"
                  value={search}
                  onChange={(e) => {
                    setSearch(e.target.value);
                    // при вводе поиска удобно сбросить на первую страницу
                    // но т.к. мы фильтруем только текущую страницу, оставим как есть
                  }}
                  className="search-input"
                />
                <div className="filters-row">
                  <select className="filter-select2">
                    <option>Filter</option>
                  </select>
                  <select className="action-select2">
                    <option>Choose action</option>
                  </select>
                  <button className="apply-btn">Apply</button>
                </div>
              </div>
            </div>

            <div className="breadcrumbs">
              <span className="link">Home</span> / <span className="link">Lists</span> /{" "}
              <span className="current">Translators</span>
            </div>

            <table className="translator-table">
              <thead>
                <tr>
                  <th>
                    <input
                      type="checkbox"
                      onChange={handleSelectAll}
                      checked={
                        visibleTranslators.length > 0 &&
                        selectedIds.length === visibleTranslators.length
                      }
                    />
                  </th>
                  <th>Name ▼</th>
                  <th>Phone ▼</th>
                  <th>Email ▼</th>
                  <th>Topik ▼</th>
                  <th>Withdraw request ▼</th>
                  <th>Call ▼</th>
                  <th>Withdraw ▼</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {visibleTranslators.map((t) => (
                  <tr key={t.id}>
                    <td>
                      <input
                        type="checkbox"
                        checked={selectedIds.includes(t.id)}
                        onChange={() => handleSelectOne(t.id)}
                      />
                    </td>
                    <td>{t.firstName} {t.lastName}</td>
                    <td>{t.phone}</td>
                    <td>{t.email}</td>
                    <td>{t.levelOfKorean}</td>
                    <td>
                      {t.hasWithdrawalRequest ? (
                        <button
                          className="request-btn"
                          onClick={() => {
                            setSelectedTranslator(t);
                            setShowWithdraw(true);
                          }}
                        >
                          Request ➤
                        </button>
                      ) : (
                        <span>None</span>
                      )}
                    </td>
                    <td>
                      <button
                        className="link-btn"
                        onClick={() => {
                          setSelectedTranslator(t);
                          setShowCallHistory(true);
                        }}
                      >
                        View ➤
                      </button>
                    </td>
                    <td>
                      <button
                        className="link-btn"
                        onClick={() => {
                          setSelectedTranslator(t);
                          setShowWithdrawHistory(true);
                        }}
                      >
                        View ➤
                      </button>
                    </td>
                    <td>
                      <button
                        className="link-btn"
                        onClick={() => {
                          setSelectedTranslator(t);
                          setShowProfile(true);
                        }}
                      >
                        👁
                      </button>
                    </td>
                  </tr>
                ))}
                {visibleTranslators.length === 0 && (
                  <tr>
                    <td colSpan={9} style={{ textAlign: "center", padding: "20px" }}>
                      Нет данных для отображения
                    </td>
                  </tr>
                )}
              </tbody>
            </table>

            <div className="pagination">
              <button
                onClick={() => setCurrentPage((p) => Math.max(p - 1, 1))}
                disabled={currentPage === 1}
              >
                Prev
              </button>
              {Array.from({ length: totalPages }, (_, i) => (
                <button
                  key={i + 1}
                  className={currentPage === i + 1 ? "active" : ""}
                  onClick={() => setCurrentPage(i + 1)}
                >
                  {i + 1}
                </button>
              ))}
              <button
                onClick={() => setCurrentPage((p) => Math.min(p + 1, totalPages))}
                disabled={currentPage === totalPages}
              >
                Next
              </button>
            </div>
          </div>
        )}

        {/* --- Withdraw --- */}
        {showWithdraw && selectedTranslator && (
          <div className="withdraw-form">
            <h1 className="withdraw-title">Withdraw</h1>
            <div className="withdraw-breadcrumbs">
              <span className="link"> Home</span> /
              <span className="link"> Lists</span> /
              <span className="link"> Translators</span> /
              <span className="current"> Withdraw</span>
            </div>
            <div className="form-box">
              <label>User Name</label>
              <input type="text" value={selectedTranslator?.name || ""} readOnly />
              <label>Bank Name</label>
              <input type="text" value={selectedTranslator?.bank || ""} readOnly />
              <label>Bank Account</label>
              <input type="text" value={selectedTranslator?.account || ""} readOnly />
              <label>Withdrawal Amount</label>
              <input type="text" value={selectedTranslator?.amount || ""} readOnly />
            </div>
            <div className="withdraw-actions">
              <button className="btn-back" onClick={() => setShowWithdraw(false)}>
                Back
              </button>
              <button
                className="btn-complete"
                onClick={async () => {
                  if (!selectedTranslator) return;
                  await approveWithdrawal(selectedTranslator.id);
                  alert("✅ Transfer completed");
                  await loadTranslators(); // обновим список
                  setShowWithdraw(false);
                }}
              >
                Transfer completed
              </button>
            </div>
          </div>
        )}

        {/* --- Call history --- */}
        {showCallHistory && selectedTranslator && (
          <div className="call-history">
            <div className="header-row2">
              <h1>Call history [{selectedTranslator?.name}]</h1>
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

            <div className="breadcrumbses">
              <span className="link">Home</span> /
              <span className="link"> Lists </span> /
              <span className="link"> Translators</span> /
              <span className="link"> Call history</span>
            </div>
            <table>
              <thead>
                <tr>
                  <th>
                    <input
                      type="checkbox"
                      onChange={handleSelectAll}
                      checked={selectedIds.length === translators.length && translators.length > 0}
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
                        onChange={handleSelectAll}
                        checked={selectedIds.length === translators.length && translators.length > 0}
                      />
                    </td>
                    <td>{c.call}</td>
                    <td>{c.date}</td>
                    <td>{c.duration}</td>
                    <td>{c.coins}</td>
                    <td>{c.theme}</td>
                    <td>{c.withdraw}</td>
                    <td>
                      {[1, 2, 3, 4, 5].map((star) => (
                        <span
                          key={star}
                          onClick={() => handleRatingChange(c.id, star)}
                          style={{
                            cursor: "pointer",
                            color: star <= c.rating ? "gold" : "lightgray",
                            fontSize: "20px",
                          }}
                        >
                          ★
                        </span>
                      ))}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            <div className="pagination">
              <button
                onClick={() => setCurrentPage((p) => Math.max(p - 1, 1))}
                disabled={currentPage === 1}
              >
                Prev
              </button>
              {Array.from({ length: totalPages }, (_, i) => (
                <button
                  key={i + 1}
                  className={currentPage === i + 1 ? "active" : ""}
                  onClick={() => setCurrentPage(i + 1)}
                >
                  {i + 1}
                </button>
              ))}
              <button
                onClick={() => setCurrentPage((p) => Math.min(p + 1, totalPages))}
                disabled={currentPage === totalPages}
              >
                Next
              </button>
            </div>
          </div>
        )}

        {/* --- Withdraw history --- */}
        {showWithdrawHistory && (
          <div className="withdraw-history">
            <div className="header-row2">
              <h1>Withdraw history</h1>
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

            <div className="breadcrumbses">
              <span className="link"> Home</span> /
              <span className="link"> Lists </span> /
              <span className="link"> Translators</span> /
              <span className="centure"> Withdraw history</span>
            </div>

            <table>
              <thead>
                <tr>
                  <th>
                    <input
                      type="checkbox"
                      onChange={handleSelectAll}
                      checked={selectedIds.length === translators.length && translators.length > 0}
                    />
                  </th>
                  <th>Withdraw ▼</th>
                  <th>Date ▼</th>
                  <th>Coins ▼</th>
                  <th>Status ▼</th>
                </tr>
              </thead>
              <tbody>
                {filteredWithdraws.map((w) => (
                  <tr key={w.id}>
                    <td>
                      <input
                        type="checkbox"
                        onChange={handleSelectAll}
                        checked={selectedIds.length === translators.length && translators.length > 0}
                      />
                    </td>
                    <td>{w.withdraw}</td>
                    <td>{w.date}</td>
                    <td>{w.coins}</td>
                    <td>{w.status}</td>
                  </tr>
                ))}
              </tbody>
            </table>

            <div className="pagination">
              <button
                onClick={() => setCurrentPage((p) => Math.max(p - 1, 1))}
                disabled={currentPage === 1}
              >
                Prev
              </button>
              {Array.from({ length: totalPages }, (_, i) => (
                <button
                  key={i + 1}
                  className={currentPage === i + 1 ? "active" : ""}
                  onClick={() => setCurrentPage(i + 1)}
                >
                  {i + 1}
                </button>
              ))}
              <button
                onClick={() => setCurrentPage((p) => Math.min(p + 1, totalPages))}
                disabled={currentPage === totalPages}
              >
                Next
              </button>
            </div>
          </div>
        )}

        {/* --- Profile modal --- */}
        {showProfile && selectedTranslator && (
          <div className="modal-overlay">
            <div className="modal">
              <button className="modal-close" onClick={() => setShowProfile(false)}>
                ✖
              </button>

              <div className="modal-top">
                <img
                  src={
                    selectedTranslator.avatar && selectedTranslator.avatar.trim() !== ""
                      ? selectedTranslator.avatar
                      : DefaultAvatar
                  }
                  alt={selectedTranslator.name}
                  className="profile-img"
                />
                <div className="modal-actions">
                  <button
                    className="btn-action"
                    onClick={() => {
                      setShowWithdraw(false);
                      setShowCallHistory(false);
                      setShowWithdrawHistory(false);
                      setShowProfile(false);
                      setShowEditAccount(true);
                    }}
                  >
                    <span>Edit account</span>
                    <img src={ArrowRight} alt="arrow" className="btn-icon" />
                  </button>

                  <button className="btn-action">
                    <span>Status</span>
                    <img src={GearIcon} alt="status" className="btn-icon" />
                  </button>
                </div>
              </div>

              <div className="modal-body">
                <div className="modal-left">
                  <h3>{selectedTranslator.name}</h3>
                  <p>
                    <b>Translations:</b>
                  </p>
                  <ul>
                    <li>Topics for translation</li>
                    <li>Shop Post Beauty salon</li>
                    <li>Taxi Car service Accident</li>
                    <li>Taxes Immigration Insurance</li>
                    <li>Hospital Vet clinic</li>
                    <li>Police Court</li>
                    <li>Business</li>
                    <li>Banquet hall Services</li>
                  </ul>
                  <p>
                    <b>Language:</b>
                  </p>
                  <ul>
                    <li>Russian</li>
                    <li>Kazakh</li>
                    <li>Korean</li>
                  </ul>
                </div>

                <div className="modal-right">
                  <p>
                    <b>Phone:</b> {selectedTranslator.phone}
                  </p>
                  <p>
                    <b>Email:</b> {selectedTranslator.email}
                  </p>
                  <p>
                    <b>TOPIK:</b> {selectedTranslator.topik}
                  </p>
                  <p>
                    <b>Birth:</b> 1990.05.10
                  </p>
                  <p>
                    <b>Status:</b> {selectedTranslator.status}
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* --- Edit account page --- */}
        {showEditAccount && (
          <>
            <div className="page-header">
              <h1>Add translator</h1>
              <div className="breadcrumbse">
                <span className="link">Home</span> /<span className="link"> Lists</span> /
                <span className="link"> Translators</span> /
                <span className="current"> Add translator</span>
              </div>
            </div>

            <div className="add-translator">
              <div className="form-container">
                {/* Левая часть */}
                <div className="form-left">
                  {/* Кликабельный квадрат — открывает выбор файла */}
                  <label htmlFor="avatarInput" className="upload-box" title="Upload avatar">
                    <img src={avatarPreview} alt="Avatar" className="avatar-preview" />
                  </label>

                  {/* Скрытый input для выбора картинки */}
                  <input
                    id="avatarInput"
                    type="file"
                    accept="image/*"
                    style={{ display: "none" }}
                    onChange={handleAvatarChange}
                  />
                </div>

                {/* Правая часть */}
                <div className="form-right">
                  <label>Full Name</label>
                  <div className="row">
                    <input type="text" placeholder="Name" />
                    <input type="text" placeholder="Surname" />
                  </div>

                  <label>Phone</label>
                  <input type="text" placeholder="Phone" />

                  <label>Birth</label>
                  <input type="text" placeholder="Birth" />

                  <DropdownMultiSelect
                    label="TOPIK"
                    options={["1 level", "2 level", "3 level", "4 level"]}
                    selected={topik}
                    onChange={setTopik}
                  />

                  <DropdownMultiSelect
                    label="Language"
                    options={["Ru", "En", "Ko", "Uz"]}
                    selected={languages}
                    onChange={setLanguages}
                  />

                  <DropdownMultiSelect
                    label="Translation’s topics"
                    options={["Theme 1", "Theme 2", "Theme 3", "Theme 4"]}
                    selected={themes}
                    onChange={setThemes}
                  />

                  <label>Upload files</label>
                  <input type="file" />

                  <div className="actions">
                    <button
                      className="cancel-btn"
                      onClick={() => {
                        setShowEditAccount(false);
                      }}
                    >
                      Cancel
                    </button>
                    <button className="save-btn" onClick={handleSubmit}>
                      Save
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </>
        )}
      </main>
    </div>
  );
}
import { useState, useRef, useEffect } from "react";
import { Link } from "react-router-dom";
import "./translator.css";
import AddIcon from "../assets/Avatar.png";
import AdminIcon from "../assets/Admin.png";
import ArrowRight from "../assets/arrow-right.png";
import GearIcon from "../assets/Icon-GearSix.png";
import DefaultAvatar from "../assets/DefaultAvatar.jpg";
import { stompService } from "../services/stompService";

// ✅ API
import api from "../services/api";
import {
  getWithdrawRequestByTranslator,
  approveWithdrawal,
} from "../api/admin";

type SortKey =
  | "name"
  | "phone"
  | "email"
  | "topik"
  | "withdraw request"
  | "call"
  | "withdraw";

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
  firstName?: string;
  lastName?: string;
  birth?: string;
  phone?: string;
  email?: string;
  levelOfKorean?: number;
  withdrawRequest?: string; 
  withdrawRequestId?: number | null; 

  bankName?: string;
  bankAccount?: string;
  withdrawAmount?: number;
  avatarUrl?: string;
  topik?: string;
  topikLevel?: number | string;
  status?: string;

  languages?: string[];
  themes?: string[];
  balance?: number;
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

  useEffect(() => {
  const token = localStorage.getItem("token");
  if (!token) return;

  stompService.connect(token, () => {
    console.log("🔔 WebSocket subscriptions enabled for ADMIN");

    stompService.subscribe("/user/topic/notification", (msg) => {
      const notif = JSON.parse(msg.body);
      alert(`🔔 ${notif.title}\n${notif.text}`);
    });

    stompService.subscribe("/user/queue/call-started", (msg) =>
      console.log("📞 CALL STARTED:", msg.body)
    );

    stompService.subscribe("/user/queue/call-ended", (msg) =>
      console.log("🔚 CALL ENDED:", msg.body)
    );

    stompService.subscribe("/user/queue/call-rejected", (msg) =>
      console.log("❌ CALL REJECTED:", msg.body)
    );

    stompService.subscribe("/user/queue/call-timeout", (msg) =>
      console.log("⏰ CALL MISSED:", msg.body)
    );

    stompService.subscribe("/user/queue/webrtc/offer", (msg) =>
      console.log("📡 OFFER:", JSON.parse(msg.body))
    );

    stompService.subscribe("/user/queue/webrtc/answer", (msg) =>
      console.log("📡 ANSWER:", JSON.parse(msg.body))
    );

    stompService.subscribe("/user/queue/webrtc/ice", (msg) =>
      console.log("❄ ICE:", JSON.parse(msg.body))
    );
  });

  return () => {
    stompService.disconnect();
  };
}, []);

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

  const [formFirstName, setFormFirstName] = useState("");
  const [formLastName, setFormLastName] = useState("");
  const [formPhone, setFormPhone] = useState("");
  const [formBirth, setFormBirth] = useState("");

  const [avatarPreview, setAvatarPreview] = useState<string>(DefaultAvatar);
  const [avatarFile, setAvatarFile] = useState<File | null>(null);

  const [topik, setTopik] = useState<string[]>([]);
  const [languages, setLanguages] = useState<string[]>([]);
  const [themes, setThemes] = useState<string[]>([]);

  const [selectedIds, setSelectedIds] = useState<number[]>([]);

  // ====== ПАГИНАЦИЯ через API ======
  const [translators, setTranslators] = useState<Translator[]>([]);
  const [currentPage, setCurrentPage] = useState<number>(1); 
  const itemsPerPage: number = 4; 
  const [totalPages, setTotalPages] = useState<number>(1);

  const [sortKey, setSortKey] = useState<SortKey | null>(null);
  const [sortDir, setSortDir] = useState<"asc" | "desc">("asc");

  const handleSort = (key: SortKey) => {
    if (sortKey === key) {
      setSortDir((p) => (p === "asc" ? "desc" : "asc"));
    } else {
      setSortKey(key);
      setSortDir("asc");
    }
  };

  const loadTranslators = async (page: number) => {
    try {
      const res = await api.get(`/admin/translators?page=${page - 1}&size=${itemsPerPage}`);
      const data = res.data;

  const list: Translator[] = (data?.content || []).map((t: any) => ({
  id: t.id,
  firstName: t.firstName ?? t.userProfile?.firstName ?? "",
  lastName: t.lastName ?? t.userProfile?.lastName ?? "",
  phone: t.phone ?? t.userProfile?.phone ?? "",
  email: t.email ?? t.userProfile?.email ?? "",
  birth: t.birth ?? t.userProfile?.dateOfBirth ?? "",

  bankName: t.bankName ?? t.userProfile?.bankName ?? "",
  bankAccount: t.bankAccount ?? t.userProfile?.bankAccount ?? "",
  withdrawAmount: t.withdrawAmount ?? t.withdrawRequest?.amount ?? 0,
  balance: t.balance ?? t.wallet?.balance ?? 0,

  topik: t.topik ?? t.levelOfKorean ?? t.userProfile?.levelOfKorean ?? "",
  status: t.status ?? "",
  withdrawRequest: t.hasWithdrawalRequest ? "Request" : "None",
  withdrawRequestId: t.withdrawRequest?.id ?? null,
  languages: t.languages ?? [],
  themes: t.themes ?? [],
  avatar: t.avatarUrl ?? "",
}));

      setTranslators(list);
      setTotalPages(data?.totalPages ?? 1);
    } catch (err) {
      console.error("Ошибка загрузки переводчиков", err);
    }
  };

  useEffect(() => {
    loadTranslators(currentPage);
  }, [currentPage]);

  // ====== Поиск (по текущей странице) ======
  const visibleTranslators = translators.filter((t) =>
    `${t.firstName} ${t.lastName}`.toLowerCase().includes(search.toLowerCase())
  );

 const sorted = [...visibleTranslators].sort((a, b) => {
    if (!sortKey) return 0;

    const getValue = (t: Translator) => {
      switch (sortKey) {
        case "name":
          return `${t.firstName} ${t.lastName}`;
        case "phone":
          return t.phone ?? "";
        case "email":
          return t.email ?? "";
        case "topik":
          return t.topik ?? "";
        case "withdraw":
          return t.withdrawRequest ?? "";
        case "call":
          return t.balance ?? 0;
        default:
          return "";
      }
    };

    const A = String(getValue(a)).toLowerCase();
    const B = String(getValue(b)).toLowerCase();

    if (A < B) return sortDir === "asc" ? -1 : 1;
    if (A > B) return sortDir === "asc" ? 1 : -1;
    return 0;
  });

  const arrow = (key: SortKey) =>
    sortKey === key ? (sortDir === "asc" ? " ▲" : " ▼") : " ▼";
  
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

const handleSubmit = async (e: React.FormEvent) => {
  e.preventDefault();

  if (!formFirstName || !formLastName || !formPhone || !formBirth) {
    alert("⚠ Заполните все поля");
    return;
  }

  try {
    const res = await api.post("/auth/register", {
      phone: formPhone,
      password: "123456789",
      confirmPassword: "123456789",
      role: "ROLE_TRANSLATOR",
    });

    const created = res.data;

     await api.put(`/admin/translators/${created.id}`, {
      firstName: formFirstName,
      lastName: formLastName,
      dateOfBirth: formBirth,
      topik: topik.join(","),
      languages,
      themes
    });

    if (avatarFile) {
      const fd = new FormData();
      fd.append("file", avatarFile);

      await api.post(`/profile/avatar/upload?userId=${created.id}`, fd, {
        headers: {
          "Content-Type": "multipart/form-data",
          Authorization: `Bearer ${localStorage.getItem("token")}`
        },
      });
    }

    alert("🎉 Переводчик создан");

    setCurrentPage(1);
    await loadTranslators(1);
    setShowEditAccount(false);

  } catch (err: any) {
    console.log("SERVER:", err?.response?.data || err);
    alert("SERVER: " + JSON.stringify(err?.response?.data));
  }
};
  // ================== CALL / WITHDRAW HISTORY (API) ==================

  // Call history
  const [calls, setCalls] = useState<Call[]>([]);
  const [callTotalPages, setCallTotalPages] = useState(1);
  const [callPage, setCallPage] = useState<number>(1);
  const [selectedTranslators, setSelectedTranslators] = useState<number[]>([]);
  const [selectedCalls, setSelectedCalls] = useState<number[]>([]);
  const [selectedWithdraws, setSelectedWithdraws] = useState<number[]>([]);
  const loadCallHistory = async (translatorId: number, page = 1) => {
    try {
      const res = await api.get(`/admin/calls/history/${translatorId}?page=${page - 1}&size=10`);
      const data = res.data?.content ?? [];
      setCallTotalPages(res.data?.totalPages ?? 1);

      const mapped: Call[] = data.map((c: any) => ({
  id: c.id ?? Math.random(),   
  call: c.name ?? "Unknown",
  date: c.date?.replace("T", " ") ?? "",
  duration: c.duration ? `${c.duration} min` : "",
  coins: c.coins ? `-${c.coins}` : "0",
  theme: c.theme ?? "",
  withdraw: c.hasRequest ? "Request" : "None",
  rating: Number(c.rating) ?? 0,
}));

      setCalls(mapped);
    } catch (err) {
      console.error("❌ Ошибка загрузки Call History", err);
      setCalls([]);
    }
  };

  const filteredCalls = calls.filter(
    (c) =>
      c.call.toLowerCase().includes(search.toLowerCase()) ||
      c.theme.toLowerCase().includes(search.toLowerCase()) ||
      c.date.toLowerCase().includes(search.toLowerCase()) ||
      c.duration.toLowerCase().includes(search.toLowerCase()) ||
      c.coins.toLowerCase().includes(search.toLowerCase())
  );

  const handleRatingChange = async (callId: number, newRating: number) => {
  setCalls((prevCalls) =>
    prevCalls.map((c) =>
      c.id === callId
        ? { ...c, rating: c.rating === newRating ? 0 : newRating }
        : c
    )
  );

  try {
    await api.post(`/admin/calls/${callId}/rating`, {
      rating: newRating,
    });
  } catch (err) {
    console.error("❌ Ошибка сохранения рейтинга", err);
  }
};

  // Withdraw history
  const [withdraws, setWithdraws] = useState<Withdraw[]>([]);
  const [withdrawTotalPages, setWithdrawTotalPages] = useState(1);
  const [withdrawPage, setWithdrawPage] = useState(1);
  const loadWithdrawHistory = async (translatorId: number, page = 1) => {
  try {
    const res = await api.get(
      `/admin/withdrawals/history/${translatorId}?page=${page - 1}&size=10`
    );

    const data = res.data?.content ?? [];

    setWithdrawTotalPages(res.data?.totalPages ?? 1);

    const mapped: Withdraw[] = data.map((w: any) => ({
      id: w.id,
      withdraw: "Withdraw",
      date: w.date?.replace("T", " ") ?? "",
      coins: w.amount ? `+ ${w.amount.toLocaleString()}` : "+0",
      status: w.status ?? "",
    }));

    setWithdraws(mapped);

  } catch (err) {
    console.error("❌ Ошибка загрузки Withdraw History", err);
    setWithdraws([]);
  }
};


  const filteredWithdraws = withdraws.filter(
    (w) =>
      w.withdraw.toLowerCase().includes(search.toLowerCase()) ||
      w.date.toLowerCase().includes(search.toLowerCase()) ||
      w.coins.toLowerCase().includes(search.toLowerCase()) ||
      w.status.toLowerCase().includes(search.toLowerCase())
  );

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
                  <li className="active">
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
          <button className="settings-btn">
            <img src={GearIcon} alt="settings" />
          </button>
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
                  <th>
  <button
    type="button"
    className="th-btn"
    onClick={() => handleSort("name")}
  >
    Name {arrow("name")}
  </button>
</th>

<th>
  <button type="button" className="th-btn" onClick={() => handleSort("phone")}>
    Phone {arrow("phone")}
  </button>
</th>

<th>
  <button type="button" className="th-btn" onClick={() => handleSort("email")}>
    Email {arrow("email")}
  </button>
</th>

<th>
  <button type="button" className="th-btn" onClick={() => handleSort("topik")}>
    Topik {arrow("topik")}
  </button>
</th>

<th>
  <button type="button" className="th-btn" onClick={() => handleSort("withdraw request")}>
    Withdraw request {arrow("withdraw request")}
  </button>
</th>

<th>
  <button type="button" className="th-btn" onClick={() => handleSort("call")}>
    Call {arrow("call")}
  </button>
</th>
<th>
  <button type="button" className="th-btn" onClick={() => handleSort("withdraw")}>
    Withdraw {arrow("withdraw")}
  </button>
</th>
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
                    <td>
                      {t.firstName} {t.lastName}
                    </td>
                    <td>{t.phone}</td>
                    <td>{t.email}</td>
                    <td>{t.topik}</td>
                    <td>
                      {t.withdrawRequest === "Request" ? (
                        <button
  className="request-btn"
  onClick={async () => {
    try {
      setSelectedTranslator(t);
      setShowWithdraw(true);

      const res = await getWithdrawRequestByTranslator(t.id);

if (!res.data?.id) {
  alert("❌ Withdrawal request not found");
  return;
}

setSelectedTranslator((prev) =>
  prev
    ? {
        ...prev,
        withdrawRequestId: res.data.id,
        withdrawAmount: res.data.sum,
        bankName: res.data.nameOfBank,
        bankAccount: res.data.accountNumber,
      }
    : prev
);
    } catch (err) {
      console.error(err);
      alert("❌ Failed to load withdrawal request");
    }
  }}
>
  Request ➤
</button>
                      ) : (
                        t.withdrawRequest || "None"
                      )}
                    </td>
                    <td>
                      <button
                      className="link-btn"
                      onClick={() => {
                        setSelectedTranslator(t);
                        setCallPage(1);  
                        setShowCallHistory(true);
                        loadCallHistory(t.id, 1);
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
                        setCurrentPage(1);   
                        loadWithdrawHistory(t.id);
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
  <div className="withdraw-page">
    <h1 className="withdraw-title">Withdraw</h1>

    <div className="breadcrumbs-withdraw">
      <span className="link">Home</span> /
      <span className="link"> Lists </span> /
      <span className="link"> Translators</span> /
      <span className="current"> Withdraw</span>
    </div>

    <div className="withdraw-container">
      <label>User Name</label>
      <input
        value={`${selectedTranslator.firstName} ${selectedTranslator.lastName}`}
        readOnly
      />

      <label>Bank Name</label>
      <input value={selectedTranslator.bankName || ""} readOnly />

      <label>Bank Account</label>
      <input value={selectedTranslator.bankAccount || ""} readOnly />

      <label>Withdrawal Amount</label>

      <p
        style={{
          margin: "-10px 0 1px 0",
          fontSize: "14px",
          color: "#6c6c6c",
          fontWeight: 500,
        }}
      >
        Balance account:{" "}
  {selectedTranslator.balance !== undefined && selectedTranslator.balance !== null
    ? selectedTranslator.balance.toLocaleString()
    : "0"}{" "}
  won
</p>

      <input
        value={
          selectedTranslator.withdrawAmount?.toLocaleString?.() ||
          selectedTranslator.withdrawAmount ||
          ""
        }
        readOnly
      />
    </div>

    <div className="withdraw-btn-group">
  <button
    className="btn-back2"
    onClick={() => setShowWithdraw(false)}
  >
    Back
  </button>

  <button
  className="btn-complete2"
  onClick={async () => {
    try {
      if (!selectedTranslator?.withdrawRequestId) {
        alert("❌ Withdrawal request ID not found");
        return;
      }

      if (
        selectedTranslator.balance === undefined ||
        selectedTranslator.balance < (selectedTranslator.withdrawAmount ?? 0)
      ) {
        alert("❌ Insufficient balance");
        return;
      }

      await approveWithdrawal(selectedTranslator.withdrawRequestId);

      alert("✅ Transfer completed");

      await loadTranslators(currentPage);
      setShowWithdraw(false);
      setSelectedTranslator(null);

    } catch (err: any) {
      console.error("❌ Withdraw error:", err);
      alert(
        err?.response?.data?.message ||
        "SERVER ERROR: Failed to approve withdrawal"
      );
    }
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
              <h1>Call history [{fullName(selectedTranslator)}]</h1>
              <div className="search-box05">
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

            <div className="breadcrumbses03">
              <span className="link">Home</span> /
              <span className="link"> Lists </span> /
              <span className="link"> Translators</span> /
              <span className="link"> Call history</span>
            </div>
            <table className="translator-table01">
              <thead>
                <tr>
                  <th>
                    <input
  type="checkbox"
  checked={
    filteredCalls.length > 0 &&
    selectedCalls.length === filteredCalls.length
  }
  onChange={(e) => {
    if (e.target.checked) {
      setSelectedCalls(filteredCalls.map((c) => c.id));
    } else {
      setSelectedCalls([]);
    }
  }}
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
  checked={selectedCalls.includes(c.id)}
  onChange={() =>
    setSelectedCalls((prev) =>
      prev.includes(c.id)
        ? prev.filter((i) => i !== c.id)
        : [...prev, c.id]
    )
  }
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
            <div className="pagination6">
              <button
              onClick={() => {
                const newPage = Math.max(callPage - 1, 1);
                setCallPage(newPage);
                loadCallHistory(selectedTranslator.id, newPage);
              }}
              disabled={callPage === 1}
              >
                Prev
                </button>

  {Array.from({ length: callTotalPages }, (_, i) => (
    <button
      key={i + 1}
      className={callPage === i + 1 ? "active" : ""}
      onClick={() => {
        setCallPage(i + 1);
        loadCallHistory(selectedTranslator.id, i + 1);
      }}
    >
      {i + 1}
    </button>
  ))}

  <button
    onClick={() => {
      const newPage = Math.min(callPage + 1, callTotalPages);
      setCallPage(newPage);
      loadCallHistory(selectedTranslator.id, newPage);
    }}
    disabled={callPage === callTotalPages}
  >
    Next
  </button>
 </div>
</div>
)}

        {/* --- Withdraw history --- */}
        {showWithdrawHistory && selectedTranslator && (
          <div className="withdraw-history">
            <div className="header-row2">
              <h1>Withdraw history [{fullName(selectedTranslator)}]</h1>
              <div className="search-box05">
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

            <div className="breadcrumbses04">
              <span className="link"> Home</span> /
              <span className="link"> Lists </span> /
              <span className="link"> Translators</span> /
              <span className="centure"> Withdraw history</span>
            </div>

            <table className="translator-table0">
              <thead>
                <tr>
                  <th>
                    <input
  type="checkbox"
  checked={
    filteredWithdraws.length > 0 &&
    selectedWithdraws.length === filteredWithdraws.length
  }
  onChange={(e) => {
    if (e.target.checked) {
      setSelectedWithdraws(filteredWithdraws.map((w) => w.id));
    } else {
      setSelectedWithdraws([]);
    }
  }}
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
  checked={selectedWithdraws.includes(w.id)}
  onChange={() =>
    setSelectedWithdraws((prev) =>
      prev.includes(w.id)
        ? prev.filter((i) => i !== w.id)
        : [...prev, w.id]
    )
  }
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

            <div className="pagination7">

  <button
    onClick={() => {
      setWithdrawPage((p) => Math.max(p - 1, 1));
      loadWithdrawHistory(selectedTranslator.id, withdrawPage - 1);
    }}
    disabled={withdrawPage === 1}
  >
    Prev
  </button>

  {Array.from({ length: withdrawTotalPages }, (_, i) => (
    <button
      key={i + 1}
      className={withdrawPage === i + 1 ? "active" : ""}
      onClick={() => {
        setWithdrawPage(i + 1);
        loadWithdrawHistory(selectedTranslator.id, i + 1);
      }}
    >
      {i + 1}
    </button>
  ))}

  <button
    onClick={() => {
      setWithdrawPage((p) => Math.min(p + 1, withdrawTotalPages));
      loadWithdrawHistory(selectedTranslator.id, withdrawPage + 1);
    }}
    disabled={withdrawPage === withdrawTotalPages}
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
                    
                    // @ts-ignore
                    selectedTranslator.avatar && String(selectedTranslator.avatar).trim() !== ""
                      // @ts-ignore
                      ? selectedTranslator.avatar
                      : DefaultAvatar
                  }
                  // @ts-ignore
                  alt={selectedTranslator.name}
                  className="profile-img"
                />
                <div className="modal-actions">
                  <button
                    className="btn-action"
                    onClick={() => {
                      if (selectedTranslator) {
                        setFormFirstName(selectedTranslator.firstName || "");
                        setFormLastName(selectedTranslator.lastName || "");
                        setFormPhone(selectedTranslator.phone || "");
                        setFormBirth(selectedTranslator.birth || "");
                      }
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
                  {/* @ts-ignore */}
                  <h3>{fullName(selectedTranslator)}</h3>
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
                    <b>Phone:</b> {selectedTranslator?.phone}
                  </p>
                  <p>
                    <b>Email:</b> {selectedTranslator?.email}
                  </p>
                  <p>
                    {/* @ts-ignore */}
                    <b>TOPIK:</b> {selectedTranslator?.topik}
                  </p>
                  <p>
                    <b>Birth:</b> {selectedTranslator?.birth}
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
                    <input
                      type="text"
                      value={formFirstName}
                      onChange={(e) => setFormFirstName(e.target.value)}
                      placeholder="Name"
                    />
                    <input
                      type="text"
                      value={formLastName}
                      onChange={(e) => setFormLastName(e.target.value)}
                      placeholder="Surname"
                    />
                  </div>

                  <label>Phone</label>
                  <input
                    type="text"
                    value={formPhone}
                    onChange={(e) => setFormPhone(e.target.value)}
                    placeholder="Phone"
                  />

                  <label>Birth</label>
                  <input
                    type="text"
                    value={formBirth}
                    onChange={(e) => setFormBirth(e.target.value)}
                    placeholder="Birth"
                  />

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
import { useState, useRef, useEffect } from "react";
import { Link } from "react-router-dom";
import { getTranslators, approveWithdrawal } from "../api/admin"; // ✅ API подключен
import "./translator.css";
import AddIcon from "../assets/Avatar.png";
import AdminIcon from "../assets/Admin.png";
import ArrowRight from "../assets/arrow-right.png";
import GearIcon from "../assets/Icon-GearSix.png";
import DefaultAvatar from "../assets/DefaultAvatar.jpg";

function DropdownMultiSelect({
  label,
  options,
  selected,
  onChange,
}) {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    const close = (e) => ref.current && !ref.current.contains(e.target) && setOpen(false);
    document.addEventListener("mousedown", close);
    return () => document.removeEventListener("mousedown", close);
  }, []);

  const toggleOption = (option) => {
    selected.includes(option)
      ? onChange(selected.filter((o) => o !== option))
      : onChange([...selected, option]);
  };

  const selectAll = () => {
    selected.length === options.length ? onChange([]) : onChange(options);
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
            <input type="checkbox" checked={selected.length === options.length} onChange={selectAll} />
            Select all
          </label>
          {options.map((opt) => (
            <label key={opt}>
              <input type="checkbox" checked={selected.includes(opt)} onChange={() => toggleOption(opt)} />
              {opt}
            </label>
          ))}
        </div>
      )}
    </div>
  );
}

// Типы
interface Translator {
  id: number;
  name: string;
  phone: string;
  email: string;
  topik: string;
  status: string;
  withdraw: string;
  bank?: string;
  account?: string;
  amount?: string;
  avatar?: string;
}

export default function TranslatorListPage() {
  const [search, setSearch] = useState("");
  const [translators, setTranslators] = useState<Translator[]>([]);
  const [selectedTranslator, setSelectedTranslator] = useState<Translator | null>(null);

  const [showWithdraw, setShowWithdraw] = useState(false);

  const loadTranslators = async () => {
    const data = await getTranslators();
    setTranslators(
      data.map((t: any) => ({
        id: t.id,
        name: t.name,
        phone: t.phone,
        email: t.email,
        topik: t.topikLevel,
        status: t.status,
        withdraw: t.withdrawStatus,
        bank: t.bankName,
        account: t.bankAccount,
        amount: t.withdrawAmount,
      }))
    );
  };

  useEffect(() => {
    loadTranslators();
  }, []);

  const filtered = translators.filter((t) =>
    t.name.toLowerCase().includes(search.toLowerCase())
  );

  const handleConfirmWithdraw = async () => {
    if (!selectedTranslator) return;
    await approveWithdrawal(selectedTranslator.id);
    alert("✅ Transfer completed!");
    setShowWithdraw(false);
    loadTranslators();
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
              <span className="menu-title">Lists</span>
              <ul>
                <li><Link to="/admin/users">User</Link></li>
                <li className="active">Translator</li>
              </ul>
            </li>
            <li>
              <span className="menu-title">Translation topics</span>
              <ul>
                <li><Link to="/admin/themes">Themes</Link></li>
                <li><Link to="/admin/categories">Categories</Link></li>
              </ul>
            </li>
          </ul>
        </nav>
        <div className="sidebar-bottom">
          <button className="add-btn"><img src={AddIcon} alt="" className="icon" />Add</button>
          <button className="settings-btn">⚙</button>
        </div>
      </aside>

      <main className="content">
        <header className="topbar">
          <div className="admin"><img src={AdminIcon} alt="" className="icon" />Admin</div>
        </header>

        {!showWithdraw && (
          <div className="translator-list">
            <h1>Translators list</h1>
            <input className="search-input" placeholder="🔍 Search" value={search} onChange={(e)=>setSearch(e.target.value)} />

            <table className="translator-table">
              <thead>
                <tr>
                  <th>Name</th><th>Phone</th><th>Email</th><th>Topik</th><th>Status</th><th>Withdraw</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((t) => (
                  <tr key={t.id}>
                    <td>{t.name}</td>
                    <td>{t.phone}</td>
                    <td>{t.email}</td>
                    <td>{t.topik}</td>
                    <td>{t.status}</td>
                    <td>
                      {t.withdraw === "Request" ? (
                        <button className="request-btn" onClick={() => { setSelectedTranslator(t); setShowWithdraw(true); }}>
                          Request →
                        </button>
                      ) : t.withdraw}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {showWithdraw && selectedTranslator && (
          <div className="withdraw-form">
            <h1>Withdraw</h1>
            <label>User Name</label>
            <input readOnly value={selectedTranslator.name} />

            <label>Bank Name</label>
            <input readOnly value={selectedTranslator.bank || ""} />

            <label>Bank Account</label>
            <input readOnly value={selectedTranslator.account || ""} />

            <label>Withdrawal Amount</label>
            <input readOnly value={selectedTranslator.amount || ""} />

            <div className="withdraw-actions">
              <button className="btn-back" onClick={() => setShowWithdraw(false)}>Back</button>
              <button className="btn-complete" onClick={handleConfirmWithdraw}>Transfer completed</button>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}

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
                  <th><input type="checkbox" onChange={handleSelectAll} checked={selectedIds.length === translators.length} /></th>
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
                    <td><input type="checkbox" onChange={handleSelectAll} checked={selectedIds.length === translators.length} /></td>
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
              <button onClick={() => setCurrentPage((p) => Math.max(p - 1, 1))} disabled={currentPage === 1}>Prev</button>
              {Array.from({ length: totalPages }, (_, i) => (
                <button key={i + 1} className={currentPage === i + 1 ? "active" : ""} onClick={() => setCurrentPage(i + 1)}>{i + 1}</button>
              ))}
              <button onClick={() => setCurrentPage((p) => Math.min(p + 1, totalPages))} disabled={currentPage === totalPages}>Next</button>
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
                  <th><input type="checkbox" onChange={handleSelectAll} checked={selectedIds.length === translators.length} /></th>
                  <th>Withdraw ▼</th>
                  <th>Date ▼</th>
                  <th>Coins ▼</th>
                  <th>Status ▼</th>
                </tr>
              </thead>
              <tbody>
                {/* ✅ Заменено: отрисовываем отфильтрованные элементы */}
                {filteredWithdraws.map((w) => (
                  <tr key={w.id}>
                    <td><input type="checkbox" onChange={handleSelectAll} checked={selectedIds.length === translators.length} /></td>
                    <td>{w.withdraw}</td>
                    <td>{w.date}</td>
                    <td>{w.coins}</td>
                    <td>{w.status}</td>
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
                  src={ selectedTranslator.avatar && selectedTranslator.avatar.trim() !== ""
                      ? selectedTranslator.avatar
                      : DefaultAvatar}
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
                  <p><b>Translations:</b></p>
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
                  <p><b>Language:</b></p>
                  <ul>
                    <li>Russian</li>
                    <li>Kazakh</li>
                    <li>Korean</li>
                  </ul>
                </div>

                <div className="modal-right">
                  <p><b>Phone:</b> {selectedTranslator.phone}</p>
                  <p><b>Email:</b> {selectedTranslator.email}</p>
                  <p><b>TOPIK:</b> {selectedTranslator.topik}</p>
                  <p><b>Birth:</b> 1990.05.10</p>
                  <p><b>Status:</b> {selectedTranslator.status}</p>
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
                <span className="link">Home</span> / 
                <span className="link"> Lists</span> / 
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
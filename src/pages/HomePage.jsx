import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { getItems } from "../services/itemService";
import Icon from "../components/ui/Icon";
import { ItemCard, EmptyState, LoadingSpinner } from "../components/ui/ItemCard";

export default function HomePage() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const navigate = useNavigate();

  useEffect(() => {
    getItems()
      .then(setItems)
      .catch(() => setItems([]))
      .finally(() => setLoading(false));
  }, []);

  const found = items.filter((i) => i.reportType === "found" || !i.reportType);

  const handleSearch = (e) => {
    e.preventDefault();
    navigate(`/browse?q=${encodeURIComponent(search.trim())}`);
  };

  return (
    <div>
      {/* ===== HERO ===== */}
      <header className="hero pt-16 pb-24 md:pt-[90px] md:pb-[110px]">
        <div className="hero-inner mx-auto max-w-[1180px] px-6">
          <span className="mb-5 inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/10 px-4 py-1.5 text-sm font-medium text-white">
            <Icon name="pin" className="h-4 w-4" /> Universiti Malaysia Kelantan ·
            Pengkalan Chepa Campus
          </span>
          <h1 className="mb-4 font-bold">
            Found Something?
            <br />
            <span className="highlight">Let's Return It.</span>
          </h1>
          <p className="mx-auto mb-8 max-w-[620px] text-lg text-white/85">
            Your campus found-item platform. Report items you've found on
            campus, browse what's been reported and reconnect people with what
            matters.
          </p>

          <form
            onSubmit={handleSearch}
            className="mx-auto mb-6 flex max-w-[640px] rounded-card bg-white p-2 shadow-lg2 max-md:flex-col max-md:gap-2"
          >
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search for an item… e.g. wallet, keys, water bottle"
              aria-label="Search items"
              className="min-w-0 flex-1 bg-transparent px-4 py-3 text-base text-gray-700 outline-none"
            />
            <button
              type="submit"
              className="inline-flex items-center justify-center whitespace-nowrap rounded-btn bg-secondary px-6 py-3 font-semibold text-white transition hover:bg-secondary-dark"
            >
              Search
            </button>
          </form>

          <div className="flex flex-col items-stretch gap-3.5 sm:flex-row sm:flex-wrap sm:justify-center">
            <Link
              to="/browse"
              className="rounded-btn bg-accent px-[30px] py-3.5 text-center font-semibold text-white transition hover:bg-accent-dark sm:w-auto"
            >
              Browse Items
            </Link>
            <Link
              to="/report"
              className="rounded-btn border-2 border-white px-[30px] py-3.5 text-center font-semibold text-white transition hover:bg-white/10 sm:w-auto"
            >
              Report Item
            </Link>
          </div>
        </div>
      </header>

      {/* ===== STATS ===== */}
      <div className="mx-auto -mt-14 max-w-[560px] px-6" style={{ position: "relative", zIndex: 5 }}>
        <div className="grid grid-cols-1 gap-4 rounded-card border border-gray-200 bg-white p-7 shadow-md2 md:p-[34px_28px]">
          {[
            [found.length, "Items Found"],
          ].map(([num, label]) => (
            <div key={label} className="text-center">
              <div className="font-head text-[34px] font-bold text-secondary">
                {loading ? "–" : num}
              </div>
              <div className="mt-0.5 text-sm font-medium text-gray-500">{label}</div>
            </div>
          ))}
        </div>
      </div>

      {/* ===== RECENTLY FOUND ===== */}
      <section className="mx-auto max-w-[1180px] px-6 py-16">
        {[
          ["Recently Found Items", "found", found, "No items reported yet", "Nothing has been reported found yet. Be the first to report an item!", "Report a Found Item"],
        ].map(([title, type, list, emptyTitle, emptyMsg, emptyBtn]) => (
          <div key={type}>
            <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
              <h2 className="flex items-center gap-2 text-2xl">
                <Icon name={type} className="h-6 w-6 text-accent" /> {title}
              </h2>
              <Link
                to="/browse"
                className="rounded-lg px-4 py-2 text-sm font-semibold text-primary transition hover:bg-secondary-light"
              >
                View all →
              </Link>
            </div>
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4 max-lg:grid-cols-2">
              {loading ? (
                <div className="col-span-full"><LoadingSpinner /></div>
              ) : list.length === 0 ? (
                <EmptyState title={emptyTitle} message={emptyMsg} to="/report" btnText={emptyBtn} />
              ) : (
                list.slice(0, 4).map((item) => <ItemCard key={item.id} item={item} />)
              )}
            </div>
          </div>
        ))}
      </section>

      {/* ===== HOW IT WORKS ===== */}
      <section className="bg-white py-16">
        <div className="mx-auto max-w-[1180px] px-6">
          <div className="mx-auto mb-11 max-w-[640px] text-center">
            <span className="mb-2.5 inline-block text-[13px] font-bold uppercase tracking-widest text-secondary">
              Simple Process
            </span>
            <h2 className="text-3xl">How It Works</h2>
            <p className="mt-3 text-gray-500">
              Three easy steps to reunite found belongings with their owners on campus.
            </p>
          </div>
          <div className="grid grid-cols-1 gap-[34px] pt-4 md:grid-cols-3">
            {[
              ["1", "report", "Report It", "Found someone's belonging on campus? Fill in the quick report form with details, location and a photo."],
              ["2", "search", "Browse & Match", "Search and filter all reported items by category, location and status to find a possible match for your missing item."],
              ["3", "heart", "Reunite", "Contact the reporter, verify ownership and arrange collection. Your item finds its way back home where it belongs."],
            ].map(([num, icon, title, desc]) => (
              <div
                key={num}
                className="relative rounded-card border border-gray-200 bg-white p-[34px_26px] text-center shadow-sm2 transition hover:-translate-y-1 hover:shadow-md2"
              >
                <div className="step-num">{num}</div>
                <div className="mx-auto my-4 flex h-[66px] w-[66px] items-center justify-center rounded-[18px] bg-secondary-light">
                  <Icon name={icon} className="h-8 w-8 text-secondary" />
                </div>
                <h3 className="mb-2 text-lg font-semibold">{title}</h3>
                <p className="text-[14.5px] text-gray-500">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ===== CTA ===== */}
      <section className="mx-auto max-w-[1180px] px-6 py-16">
        <div className="flex flex-wrap items-center justify-between gap-6 rounded-card p-10 text-white shadow-md2"
          style={{ background: "linear-gradient(120deg, #123B46, #1B5560)" }}>
          <div>
            <h2 className="mb-1.5 text-2xl text-white md:text-3xl">Found something on campus?</h2>
            <p className="max-w-[520px] text-white/80">
              Be a campus hero — report it on Findora so it can be returned to its grateful owner.
            </p>
          </div>
          <Link
            to="/report"
            className="rounded-btn bg-accent px-[30px] py-3.5 text-base font-semibold text-white transition hover:bg-accent-dark"
          >
            Report an Item
          </Link>
        </div>
      </section>
    </div>
  );
}

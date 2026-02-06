import { useEffect, useMemo, useState } from "react";

type InventoryRow = {
  name: string;
  opening: string;
  soldQty: string;
  soldDate: string;
  closing: string;
  reorder: "OK" | "Low" | "Reorder";
  notes: string;
  counted: boolean;
};

const inventoryItems = [
  "Avon Bade Tape",
  "Faber Castell Highlighter",
  "Reynolds Correction Pen",
  "Reynolds Liquiflo Pen",
  "Flair Move Mechanical Pencil",
  "Montex Hy-speed Glitter",
  "Duck Tape",
  "Graphic 05 Luxor Pen",
  "Montex Student Fountain Pen",
  "Promise Tape Chote",
  "Premiere Tape",
  "CAPE 1 Tape",
  "Chote Correction Pen",
  "Flair Ink Carbonix",
  "Luxor Sketch Pen",
  "Flair X-tra Strong 2.0mm Lead",
  "Flair Move NX Mechanical Pencil 2.0mm",
  "Name Slip Radhey Radhey",
  "Royal King Proctid Strip",
  "Punch Paper Blank",
  "Punch Paper Line",
  "File Cardboard",
  "File Plastic",
  "File Cardboard Small",
  "File Plastic Chote",
  "Folder",
  "Hauser Set Kit",
  "Carbon Paper",
  "Pentonic Ball Pen",
  "Elkos Style Ball Pen",
  "Pins",
  "Elkos 33 Ball Pen",
  "Elkos Fzy Gel",
  "Starline Gel Black",
  "Elkos Shine",
  "Camel Sparkle Glitter Colour",
  "Doms Wax Crayons Extra Long",
  "Doms Wax Crayons Short",
  "Elkos ESL Ball Pen",
  "Kores Colour Pencil",
  "Natraj Blade Cutter Mine",
  "Doms Geoplus Geometry Box",
  "Doms Oil Pastels",
  "Camel Wax Crayons",
  "Blue Pencil Natraj",
  "Hauser Mechanical Pencil 0.7mm",
  "Promise Sparkling Tape",
  "Camlin Klick Lead Pencil 0.7mm",
  "Apsara Longpoint Sharpener",
  "Doms Water Colour Pen Sketch",
  "Win Tempera Water Colours",
  "Pentonic Gel Pen",
  "Camlin Scale 15cm",
  "Tyson Wooden Scale 30cm",
  "Natraj Plastic Scale 30cm",
  "Fevicol MR",
  "Camlin Fine Tip Permanent Marker",
  "Camlin Bold-E Whiteboard Marker",
  "Natraj Scale 621",
  "Fevi Gum",
  "Luxor Sketch Pen",
  "Citizen Calculator",
  "Doms Triangle Rubber",
  "Citizen Small Calculator",
  "Natraj Gelix Gel Pen",
  "Brite Ball Pen 0.7",
  "Natraj Super X",
  "Linc Glycer",
  "Linc Signetta",
  "JC Sharp Cut Scissor",
  "Camel Water Colour Tube",
  "Fevicol General Purpose",
  "Pride White Envelope Gold",
  "Shear Wilson Big Scissor",
  "Camlin Drawing Pencil",
  "Doms Geofine Geometry Box",
  "Fevicol Mess Free",
  "Shine Geometry Box",
  "Fevicryl Acrylic Colour Water",
  "Fevi Gum Small Pack",
  "Fevicryl Acrylic Colour Water Small",
  "Camlin Colour Pencil",
  "Kangaro Stapler Pins",
  "Kangaro Stapler",
  "Apsara Eraser",
  "Kangaro Stapler Big",
  "Camel Plastic Crayons",
  "Camel Poster Colour",
  "Ashoka Stamp Pad",
  "Natraj Mist Ball Pen",
  "SK Deluxe Steel Scale",
  "Natraj 621 Plasto Eraser",
  "Star Gift Envelope Colour",
  "Fevi Stick Big",
  "Fevicol General Purpose",
  "Doms Mint Eraser",
  "Camel Poster Colour",
  "Apsara Wax Crayons",
  "Camel Water Colour Tube",
  "Fevi Kwik",
  "Doms Triangle Pencil",
  "Natraj Colour Pencil",
  "Apsara Beauty and Gold Pencil",
  "Natraj Bold Pencil",
  "Kores Kool Toolz Clay",
  "Camlin Compass",
  "Natraj Sharpener",
  "Camel Plastic Crayons Small",
  "Natraj Handy Cutter Blade",
  "Kores Kool Toolz Small Rocket",
  "Kores Kool Toolz Small Bear",
  "Kores Kool Toolz Big Egg",
  "Kores Kool Toolz Big Triangle Egg",
  "Camlin Hi-Par Lead 0.5mm",
  "Camel Brush Pens",
  "Kangaro Stapler Pin Medium",
  "Pride White Envelope Gold",
  "Camlin Bold-E Permanent Marker",
  "Apsara Rubber",
  "Rangeela Water Colour",
  "Fevi Stick Medium",
  "Fevi Stick Small",
  "Kores White Chalk",
];

const quickTips = [
  "Record the sold date and quantity for each item to track daily sales.",
  "Use the checkbox to confirm the count is done for the day.",
  "Set reorder status so you know what to buy next.",
];

const reorderList = [
  "Fevicol General Purpose",
  "Camel Poster Colour",
  "Kangaro Stapler Pins",
  "Flair Move NX Mechanical Pencil 2.0mm",
  "Kores White Chalk",
];

const exportColumns = [
  "Report Date",
  "Item Name",
  "Opening Stock",
  "Sold Date",
  "Sold Quantity",
  "Closing Stock",
  "Reorder Level",
  "Notes",
  "Counted",
];

function formatDate(value: string) {
  if (!value) return "";
  const date = new Date(value);
  return date.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function getToday() {
  const now = new Date();
  return now.toISOString().split("T")[0];
}

const createInitialRows = (selectedDate: string): InventoryRow[] =>
  inventoryItems.map((name) => ({
    name,
    opening: "",
    soldQty: "",
    soldDate: selectedDate,
    closing: "",
    reorder: "OK",
    notes: "",
    counted: false,
  }));

const STORAGE_KEY = "inventory-checklist-by-date";

type StoredState = Record<string, InventoryRow[]>;

const loadStoredState = (): StoredState => {
  if (typeof window === "undefined") return {};
  const raw = window.localStorage.getItem(STORAGE_KEY);
  if (!raw) return {};
  try {
    return JSON.parse(raw) as StoredState;
  } catch {
    return {};
  }
};

const saveStoredState = (state: StoredState) => {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
};

const getStoredRows = (date: string): InventoryRow[] | null => {
  const data = loadStoredState();
  return data[date] ?? null;
};

const updateStoredRows = (date: string, rows: InventoryRow[]) => {
  const data = loadStoredState();
  data[date] = rows;
  saveStoredState(data);
};

function toNumber(value: string) {
  const parsed = Number(value);
  return Number.isNaN(parsed) ? 0 : parsed;
}

function escapeCsv(value: string) {
  if (value.includes(",") || value.includes("\n") || value.includes('"')) {
    return `"${value.replace(/"/g, '""')}"`;
  }
  return value;
}

export function App() {
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedDate, setSelectedDate] = useState(getToday);
  const [rows, setRows] = useState<InventoryRow[]>(() => {
    const stored = getStoredRows(getToday());
    return stored ?? createInitialRows(getToday());
  });

  useEffect(() => {
    const stored = getStoredRows(selectedDate);
    if (stored) {
      setRows(stored);
    } else {
      setRows(createInitialRows(selectedDate));
    }
  }, [selectedDate]);

  useEffect(() => {
    updateStoredRows(selectedDate, rows);
  }, [rows, selectedDate]);

  const filteredRows = useMemo(() => {
    const term = searchTerm.toLowerCase().trim();
    if (!term) return rows;
    return rows.filter((row) => row.name.toLowerCase().includes(term));
  }, [rows, searchTerm]);

  const totals = useMemo(() => {
    const totalSold = rows.reduce((sum, row) => sum + toNumber(row.soldQty), 0);
    const totalInventory = rows.reduce((sum, row) => sum + toNumber(row.closing), 0);
    const lowStock = rows.filter((row) => row.reorder !== "OK").length;
    return { totalSold, totalInventory, lowStock };
  }, [rows]);

  const summaryCards = [
    {
      title: "Today Sales",
      description: "Total units sold across all items",
      value: totals.totalSold.toString(),
      trend: `Report date: ${formatDate(selectedDate)}`,
    },
    {
      title: "Items Low Stock",
      description: "Marked Low or Reorder",
      value: totals.lowStock.toString(),
      trend: "Check reorder list",
    },
    {
      title: "Total Inventory",
      description: "Closing stock across all items",
      value: totals.totalInventory.toString(),
      trend: `Across ${rows.length} SKUs`,
    },
  ];

  const handleRowChange = (index: number, changes: Partial<InventoryRow>) => {
    setRows((prev) =>
      prev.map((row, rowIndex) => (rowIndex === index ? { ...row, ...changes } : row))
    );
  };

  const handleDownload = () => {
    const headers = exportColumns;
    const content = rows.map((row) => [
      selectedDate,
      row.name,
      row.opening,
      row.soldDate,
      row.soldQty,
      row.closing,
      row.reorder,
      row.notes,
      row.counted ? "Yes" : "No",
    ]);

    const csvLines = [
      headers.join(","),
      ...content.map((line) => line.map((cell) => escapeCsv(String(cell ?? ""))).join(",")),
    ];

    const blob = new Blob([csvLines.join("\n")], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `inventory-${selectedDate}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      <header className="border-b border-white/10 bg-slate-950/80 backdrop-blur">
        <div className="mx-auto flex max-w-7xl flex-col gap-6 px-6 py-8 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <p className="text-sm font-medium uppercase tracking-[0.2em] text-emerald-300">
              Daily Inventory Checklist
            </p>
            <h1 className="mt-2 text-3xl font-semibold text-white lg:text-4xl">
              Stationery Store Sales & Stock Tracker
            </h1>
            <p className="mt-2 max-w-2xl text-sm text-slate-300">
              Track daily sales, closing stock, and reorder needs for all inventory items. Export the
              checklist to Excel or print the list for manual counting.
            </p>
          </div>
          <div className="flex flex-col gap-4 rounded-2xl border border-white/10 bg-slate-900/70 p-4 text-sm text-slate-200 shadow-lg lg:w-[320px]">
            <div className="flex items-center justify-between">
              <span className="text-slate-400">Checklist date</span>
              <input
                type="date"
                value={selectedDate}
                onChange={(event) => setSelectedDate(event.target.value)}
                className="rounded-lg border border-white/10 bg-slate-950 px-3 py-1.5 text-sm text-white"
              />
            </div>
            <div className="rounded-lg border border-emerald-500/40 bg-emerald-500/10 px-3 py-2 text-emerald-200">
              Selected: {formatDate(selectedDate)}
            </div>
            <p className="text-xs text-slate-300">
              Data is saved automatically for each date so you can search it anytime later.
            </p>
            <button
              onClick={handleDownload}
              className="no-print rounded-lg bg-emerald-400/90 px-4 py-2 text-sm font-semibold text-emerald-950 shadow-lg shadow-emerald-500/30"
            >
              Download Excel (CSV)
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto flex w-full max-w-7xl flex-col gap-10 px-6 py-10">
        <section className="grid gap-6 lg:grid-cols-3">
          {summaryCards.map((card) => (
            <div
              key={card.title}
              className="rounded-2xl border border-white/10 bg-slate-900/60 p-6 shadow-lg"
            >
              <p className="text-sm uppercase tracking-[0.2em] text-slate-400">{card.title}</p>
              <p className="mt-4 text-3xl font-semibold text-white">{card.value}</p>
              <p className="mt-2 text-sm text-slate-300">{card.description}</p>
              <p className="mt-4 text-xs font-medium text-emerald-300">{card.trend}</p>
            </div>
          ))}
        </section>

        <section className="grid gap-6 lg:grid-cols-[1.2fr_0.8fr]">
          <div className="rounded-2xl border border-white/10 bg-slate-900/60 p-6 shadow-lg">
            <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
              <div>
                <h2 className="text-xl font-semibold text-white">Inventory checklist</h2>
                <p className="text-sm text-slate-400">
                  Search items, enter sold date, and record the quantity sold each day.
                </p>
              </div>
              <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
                <input
                  type="text"
                  placeholder="Search item"
                  value={searchTerm}
                  onChange={(event) => setSearchTerm(event.target.value)}
                  className="no-print w-full rounded-lg border border-white/10 bg-slate-950 px-3 py-2 text-sm text-white sm:w-56"
                />
                <button
                  onClick={handlePrint}
                  className="no-print rounded-lg border border-white/10 bg-white/10 px-4 py-2 text-sm text-white"
                >
                  Print Checklist
                </button>
              </div>
            </div>

            <div className="mt-6 overflow-hidden rounded-2xl border border-white/10">
              <table className="w-full text-left text-sm text-slate-200">
                <thead className="bg-white/5 text-xs uppercase tracking-[0.2em] text-slate-400">
                  <tr>
                    <th className="px-4 py-3">Done</th>
                    <th className="px-4 py-3">Item</th>
                    <th className="px-4 py-3">Opening</th>
                    <th className="px-4 py-3">Sold Date</th>
                    <th className="px-4 py-3">Sold Qty</th>
                    <th className="px-4 py-3">Closing</th>
                    <th className="px-4 py-3">Reorder</th>
                    <th className="px-4 py-3">Notes</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                  {filteredRows.map((row, index) => (
                    <tr key={`${row.name}-${index}`} className="hover:bg-white/5">
                      <td className="px-4 py-3">
                        <input
                          type="checkbox"
                          checked={row.counted}
                          onChange={(event) =>
                            handleRowChange(index, { counted: event.target.checked })
                          }
                          className="h-4 w-4 rounded border-white/20 bg-slate-950 text-emerald-400 focus:ring-emerald-300"
                        />
                      </td>
                      <td className="px-4 py-3 font-medium text-white">{row.name}</td>
                      <td className="px-4 py-3">
                        <input
                          type="number"
                          min={0}
                          placeholder="0"
                          value={row.opening}
                          onChange={(event) => handleRowChange(index, { opening: event.target.value })}
                          className="w-20 rounded-lg border border-white/10 bg-slate-950 px-2 py-1 text-sm text-white"
                        />
                      </td>
                      <td className="px-4 py-3">
                        <input
                          type="date"
                          value={row.soldDate}
                          onChange={(event) => handleRowChange(index, { soldDate: event.target.value })}
                          className="rounded-lg border border-white/10 bg-slate-950 px-2 py-1 text-sm text-white"
                        />
                      </td>
                      <td className="px-4 py-3">
                        <input
                          type="number"
                          min={0}
                          placeholder="0"
                          value={row.soldQty}
                          onChange={(event) => handleRowChange(index, { soldQty: event.target.value })}
                          className="w-20 rounded-lg border border-white/10 bg-slate-950 px-2 py-1 text-sm text-white"
                        />
                      </td>
                      <td className="px-4 py-3">
                        <input
                          type="number"
                          min={0}
                          placeholder="0"
                          value={row.closing}
                          onChange={(event) => handleRowChange(index, { closing: event.target.value })}
                          className="w-20 rounded-lg border border-white/10 bg-slate-950 px-2 py-1 text-sm text-white"
                        />
                      </td>
                      <td className="px-4 py-3">
                        <select
                          value={row.reorder}
                          onChange={(event) =>
                            handleRowChange(index, {
                              reorder: event.target.value as InventoryRow["reorder"],
                            })
                          }
                          className="rounded-lg border border-white/10 bg-slate-950 px-2 py-1 text-sm text-white"
                        >
                          <option>OK</option>
                          <option>Low</option>
                          <option>Reorder</option>
                        </select>
                      </td>
                      <td className="px-4 py-3">
                        <input
                          type="text"
                          placeholder="Supplier / notes"
                          value={row.notes}
                          onChange={(event) => handleRowChange(index, { notes: event.target.value })}
                          className="w-full rounded-lg border border-white/10 bg-slate-950 px-2 py-1 text-sm text-white"
                        />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="flex flex-col gap-6">
            <div className="rounded-2xl border border-white/10 bg-slate-900/60 p-6 shadow-lg">
              <h3 className="text-lg font-semibold text-white">Daily checklist tips</h3>
              <ul className="mt-4 space-y-3 text-sm text-slate-300">
                {quickTips.map((tip) => (
                  <li key={tip} className="flex gap-2">
                    <span className="mt-1 h-2 w-2 rounded-full bg-emerald-400"></span>
                    <span>{tip}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="rounded-2xl border border-white/10 bg-slate-900/60 p-6 shadow-lg">
              <h3 className="text-lg font-semibold text-white">Reorder priority list</h3>
              <p className="mt-2 text-sm text-slate-400">
                Items already flagged below reorder level.
              </p>
              <div className="mt-4 space-y-3">
                {reorderList.map((item) => (
                  <div
                    key={item}
                    className="flex items-center justify-between rounded-xl border border-amber-500/20 bg-amber-500/10 px-4 py-3 text-sm text-amber-100"
                  >
                    <span>{item}</span>
                    <span className="text-xs font-semibold uppercase tracking-[0.2em]">Order</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="rounded-2xl border border-white/10 bg-slate-900/60 p-6 shadow-lg">
              <h3 className="text-lg font-semibold text-white">Excel columns to include</h3>
              <div className="mt-4 flex flex-wrap gap-2">
                {exportColumns.map((column) => (
                  <span
                    key={column}
                    className="rounded-full border border-white/10 bg-white/10 px-3 py-1 text-xs text-slate-200"
                  >
                    {column}
                  </span>
                ))}
              </div>
              <p className="mt-4 text-xs text-slate-400">
                Download the CSV and open it in Excel. Use filters by sold date to track daily sales.
              </p>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}

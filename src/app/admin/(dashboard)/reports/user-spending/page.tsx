"use client";

import { useState } from "react";
import Link from "next/link";
import { useTranslation } from "@/contexts/TranslationContext";

type UserSpending = {
  userId: string;
  email: string;
  name: string;
  totalAmount: number;
  orderCount: number;
};

type PageResult = {
  data: UserSpending[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
};

const PAGE_SIZE_OPTIONS = [10, 20, 50, 100];

export default function UserSpendingReportPage() {
  const { t } = useTranslation();
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [result, setResult] = useState<PageResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [pageSize, setPageSize] = useState(10);
  const [page, setPage] = useState(1);

  async function fetchData(p: number, ps: number) {
    if (!startDate || !endDate) return;
    setLoading(true);
    try {
      const res = await fetch(
        `/api/admin/reports/user-spending?startDate=${startDate}&endDate=${endDate}&page=${p}&pageSize=${ps}`
      );
      if (res.ok) {
        const data = await res.json();
        setResult(data);
        setPage(p);
        setPageSize(ps);
      }
    } finally {
      setLoading(false);
    }
  }

  function handleSearch() {
    setPage(1);
    fetchData(1, pageSize);
  }

  function handlePageSizeChange(newSize: number) {
    fetchData(1, newSize);
  }

  function handleDownloadCsv() {
    if (!startDate || !endDate) return;
    window.open(
      `/api/admin/reports/user-spending/csv?startDate=${startDate}&endDate=${endDate}`,
      "_blank"
    );
  }

  return (
    <div>
      <h1 className="text-2xl font-bold mb-6">
        {t("{TEXT_120}", "User Spending Report")}
      </h1>

      {/* Date range filter */}
      <div className="bg-white rounded-xl shadow-sm border border-stone-200 p-6 mb-6">
        <div className="flex flex-wrap items-end gap-4">
          <div>
            <label className="block text-sm font-medium text-stone-700 mb-1">
              {t("{TEXT_121}", "Start Date")}
            </label>
            <input
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              className="px-3 py-2 border border-stone-300 rounded-lg text-stone-900 focus:outline-none focus:border-amber-500"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-stone-700 mb-1">
              {t("{TEXT_122}", "End Date")}
            </label>
            <input
              type="date"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              className="px-3 py-2 border border-stone-300 rounded-lg text-stone-900 focus:outline-none focus:border-amber-500"
            />
          </div>
          <button
            onClick={handleSearch}
            disabled={!startDate || !endDate || loading}
            className="bg-amber-600 text-white px-6 py-2 rounded-lg hover:bg-amber-700 transition-colors disabled:opacity-50"
          >
            {loading
              ? t("{TEXT_18}", "Loading...")
              : t("{TEXT_123}", "Search")}
          </button>
          {result && result.data.length > 0 && (
            <button
              onClick={handleDownloadCsv}
              className="px-6 py-2 border border-stone-300 rounded-lg text-stone-700 hover:bg-stone-50 transition-colors"
            >
              {t("{TEXT_124}", "Download CSV")}
            </button>
          )}
        </div>
      </div>

      {/* Results */}
      {result && (
        <>
          {/* Page size selector */}
          <div className="flex items-center justify-between mb-4">
            <p className="text-sm text-stone-600">
              {t("{TEXT_125}", "Total")}: {result.total}{" "}
              {t("{TEXT_126}", "users with spending")}
            </p>
            <div className="flex items-center gap-2">
              <label className="text-sm text-stone-600">
                {t("{TEXT_127}", "Per page")}:
              </label>
              <select
                value={pageSize}
                onChange={(e) =>
                  handlePageSizeChange(parseInt(e.target.value, 10))
                }
                className="px-2 py-1 border border-stone-300 rounded text-sm text-stone-900 focus:outline-none focus:border-amber-500"
              >
                {PAGE_SIZE_OPTIONS.map((size) => (
                  <option key={size} value={size}>
                    {size}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-sm border border-stone-200 overflow-hidden">
            <table className="w-full">
              <thead className="bg-stone-50 border-b border-stone-200">
                <tr>
                  <th className="text-left px-6 py-3 text-sm font-semibold text-stone-600">
                    {t("{TEXT_52}", "Email")}
                  </th>
                  <th className="text-left px-6 py-3 text-sm font-semibold text-stone-600">
                    {t("{TEXT_58}", "Name")}
                  </th>
                  <th className="text-left px-6 py-3 text-sm font-semibold text-stone-600">
                    {t("{TEXT_128}", "Order Count")}
                  </th>
                  <th className="text-left px-6 py-3 text-sm font-semibold text-stone-600">
                    {t("{TEXT_129}", "Total Spending")}
                  </th>
                  <th className="text-left px-6 py-3 text-sm font-semibold text-stone-600">
                    {t("{TEXT_40}", "Actions")}
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100">
                {result.data.map((row) => (
                  <tr key={row.userId}>
                    <td className="px-6 py-4 text-sm text-stone-800">
                      {row.email}
                    </td>
                    <td className="px-6 py-4 text-sm text-stone-800">
                      {row.name || "-"}
                    </td>
                    <td className="px-6 py-4 text-sm text-stone-800">
                      {row.orderCount}
                    </td>
                    <td className="px-6 py-4 text-sm font-medium text-stone-800">
                      ${row.totalAmount.toFixed(2)}
                    </td>
                    <td className="px-6 py-4">
                      <Link
                        href={`/admin/reports/user-spending/${row.userId}?startDate=${startDate}&endDate=${endDate}`}
                        className="text-sm text-amber-600 hover:text-amber-700 underline"
                      >
                        {t("{TEXT_130}", "View Details")}
                      </Link>
                    </td>
                  </tr>
                ))}
                {result.data.length === 0 && (
                  <tr>
                    <td
                      colSpan={5}
                      className="px-6 py-8 text-center text-stone-400"
                    >
                      {t("{TEXT_131}", "No spending data found.")}
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          {result.totalPages > 1 && (
            <div className="flex items-center justify-center gap-2 mt-4">
              <button
                onClick={() => fetchData(page - 1, pageSize)}
                disabled={page <= 1}
                className="px-3 py-1 text-sm border border-stone-300 rounded hover:bg-stone-50 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {t("{TEXT_132}", "Previous")}
              </button>
              <span className="text-sm text-stone-600">
                {page} / {result.totalPages}
              </span>
              <button
                onClick={() => fetchData(page + 1, pageSize)}
                disabled={page >= result.totalPages}
                className="px-3 py-1 text-sm border border-stone-300 rounded hover:bg-stone-50 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {t("{TEXT_133}", "Next")}
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}

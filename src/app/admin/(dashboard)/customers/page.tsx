"use client";

import { useEffect, useState } from "react";
import { useTranslation } from "@/contexts/TranslationContext";

type Customer = {
  id: string;
  email: string;
  name: string | null;
  status: string;
  createdAt: string;
};

const STATUS_FILTERS = ["all", "pending", "approved", "rejected"] as const;

export default function AdminCustomersPage() {
  const { t } = useTranslation();
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<string>("pending");

  function fetchCustomers(status: string) {
    setLoading(true);
    const url = status === "all" ? "/api/admin/customers" : `/api/admin/customers?status=${status}`;
    fetch(url)
      .then((res) => res.json())
      .then((data) => {
        setCustomers(data);
        setLoading(false);
      });
  }

  useEffect(() => {
    fetchCustomers(filter);
  }, [filter]);

  async function handleUpdateStatus(id: string, status: "approved" | "rejected") {
    const res = await fetch(`/api/admin/customers/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
    if (res.ok) {
      fetchCustomers(filter);
    }
  }

  const filterLabels: Record<string, string> = {
    all: t("{TEXT_78}", "All"),
    pending: t("{TEXT_74}", "Pending"),
    approved: t("{TEXT_75}", "Approved"),
    rejected: t("{TEXT_76}", "Rejected"),
  };

  const statusBadge = (status: string) => {
    const styles =
      status === "approved"
        ? "bg-green-100 text-green-800"
        : status === "rejected"
        ? "bg-red-100 text-red-800"
        : "bg-yellow-100 text-yellow-800";
    return <span className={`text-xs px-2 py-1 rounded ${styles}`}>{filterLabels[status] ?? status}</span>;
  };

  return (
    <div>
      <h1 className="text-2xl font-bold mb-2">{t("{TEXT_70}", "Customers")}</h1>
      <p className="text-stone-600 mb-6">{t("{TEXT_71}", "Manage customer registrations")}</p>

      <div className="flex gap-2 mb-4">
        {STATUS_FILTERS.map((s) => (
          <button
            key={s}
            onClick={() => setFilter(s)}
            className={`px-4 py-2 text-sm rounded transition-colors ${
              filter === s
                ? "bg-amber-600 text-white"
                : "bg-stone-100 text-stone-700 hover:bg-stone-200"
            }`}
          >
            {filterLabels[s]}
          </button>
        ))}
      </div>

      {loading ? (
        <div>{t("{TEXT_18}", "Loading...")}</div>
      ) : (
        <div className="bg-white rounded-xl shadow-sm border border-stone-200 overflow-hidden">
          <table className="w-full">
            <thead className="bg-stone-50 border-b border-stone-200">
              <tr>
                <th className="text-left px-6 py-3 text-sm font-semibold text-stone-600">
                  {t("{TEXT_58}", "Name")}
                </th>
                <th className="text-left px-6 py-3 text-sm font-semibold text-stone-600">
                  {t("{TEXT_52}", "Email")}
                </th>
                <th className="text-left px-6 py-3 text-sm font-semibold text-stone-600">
                  {t("{TEXT_28}", "Status")}
                </th>
                <th className="text-left px-6 py-3 text-sm font-semibold text-stone-600">
                  {t("{TEXT_79}", "Registered")}
                </th>
                <th className="text-left px-6 py-3 text-sm font-semibold text-stone-600">
                  {t("{TEXT_40}", "Actions")}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100">
              {customers.map((customer) => (
                <tr key={customer.id}>
                  <td className="px-6 py-4 text-sm text-stone-800">
                    {customer.name || "-"}
                  </td>
                  <td className="px-6 py-4 text-sm text-stone-800">
                    {customer.email}
                  </td>
                  <td className="px-6 py-4">
                    {statusBadge(customer.status)}
                  </td>
                  <td className="px-6 py-4 text-sm text-stone-500">
                    {new Date(customer.createdAt).toLocaleDateString()}
                  </td>
                  <td className="px-6 py-4">
                    {customer.status === "pending" && (
                      <div className="flex gap-2">
                        <button
                          onClick={() => handleUpdateStatus(customer.id, "approved")}
                          className="text-xs px-3 py-1 bg-green-600 text-white rounded hover:bg-green-700"
                        >
                          {t("{TEXT_72}", "Approve")}
                        </button>
                        <button
                          onClick={() => handleUpdateStatus(customer.id, "rejected")}
                          className="text-xs px-3 py-1 bg-red-600 text-white rounded hover:bg-red-700"
                        >
                          {t("{TEXT_73}", "Reject")}
                        </button>
                      </div>
                    )}
                    {customer.status === "approved" && (
                      <button
                        onClick={() => handleUpdateStatus(customer.id, "rejected")}
                        className="text-xs px-3 py-1 bg-red-100 text-red-700 rounded hover:bg-red-200"
                      >
                        {t("{TEXT_73}", "Reject")}
                      </button>
                    )}
                    {customer.status === "rejected" && (
                      <button
                        onClick={() => handleUpdateStatus(customer.id, "approved")}
                        className="text-xs px-3 py-1 bg-green-100 text-green-700 rounded hover:bg-green-200"
                      >
                        {t("{TEXT_72}", "Approve")}
                      </button>
                    )}
                  </td>
                </tr>
              ))}
              {customers.length === 0 && (
                <tr>
                  <td colSpan={5} className="px-6 py-8 text-center text-stone-400">
                    {t("{TEXT_77}", "No customers found.")}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

import React, { useMemo, useState } from 'react';
import {
  executeCustomerOrderJoin,
  executeProductQuery,
  ProductRow,
  SAMPLE_CUSTOMERS,
  SAMPLE_ORDERS,
  SAMPLE_PRODUCTS,
} from '../../engine/simulations';
import { Lesson } from '../../types/course';
import { MovingPacket } from './MotionPrimitives';
import { SqlExtraStage } from './SqlExtraStage';

interface SqlStageProps {
  lesson: Lesson;
  stepIndex: number;
  isPaused?: boolean;
  onSqlUpdate?: (sql: string, resultCount: number) => void;
}

export const SqlStage: React.FC<SqlStageProps> = ({
  lesson,
  stepIndex,
  isPaused = false,
  onSqlUpdate,
}) => {
  const [category, setCategory] = useState<'All' | ProductRow['category']>('All');
  const [maxPrice, setMaxPrice] = useState<number>(150);
  const [sortBy, setSortBy] = useState<'id' | 'price_asc' | 'price_desc' | 'rating_desc'>('id');
  const [limit, setLimit] = useState<number>(6);
  const [joinType, setJoinType] = useState<'INNER' | 'LEFT'>('LEFT');

  const activeFilter = useMemo(() => {
    if (lesson.visualId !== 'sql-filter-sort') {
      return { category: 'All' as const, maxPrice: 150, sortBy: 'id' as const, limit: 6 };
    }
    return { category, maxPrice, sortBy, limit };
  }, [lesson.visualId, category, maxPrice, sortBy, limit]);

  const queryOutput = useMemo(() => {
    const out = executeProductQuery(SAMPLE_PRODUCTS, activeFilter);
    onSqlUpdate?.(out.sql, out.results.length);
    return out;
  }, [activeFilter, onSqlUpdate]);

  const matchedIds = useMemo(
    () => new Set(queryOutput.results.map((r) => r.id)),
    [queryOutput.results]
  );

  if (
    lesson.visualId === 'sql-group-by' ||
    lesson.visualId === 'sql-indexes' ||
    lesson.visualId === 'sql-transactions'
  ) {
    return <SqlExtraStage lesson={lesson} stepIndex={stepIndex} isPaused={isPaused} />;
  }

  if (lesson.visualId === 'sql-app-db') {
    const querySent = stepIndex >= 1;
    const rowsReturned = stepIndex >= 2;
    const appRendered = stepIndex >= 3;

    return (
      <div className={`flex flex-col h-full justify-between gap-3 ${isPaused ? 'motion-paused' : ''}`}>
        {/* Animated Query Wire Strip showing live request/response pulses */}
        <div className="bg-white/85 dark:bg-[#1E2027] border border-[#1D1B18]/12 dark:border-white/12 rounded-xl px-3 py-2">
          <svg viewBox="0 0 600 34" className="w-full h-8 select-none">
            <text x="14" y="21" fontSize="11" fontFamily="JetBrains Mono, monospace" fontWeight="600" fill="#C25E28">
              PostgreSQL
            </text>
            <text x="586" y="21" textAnchor="end" fontSize="11" fontFamily="JetBrains Mono, monospace" fontWeight="600" fill="currentColor">
              shop.app
            </text>

            {/* Query line (App -> DB) */}
            <path
              d="M 500 12 L 112 12"
              fill="none"
              stroke={querySent ? '#C25E28' : '#1D1B1822'}
              strokeWidth="2"
              strokeDasharray="5 5"
              className={querySent ? 'animate-dash-flow' : ''}
            />
            {querySent && (
              <MovingPacket path="M 500 12 L 112 12" color="#C25E28" durationSec={1.4} radius={4} isPaused={isPaused} />
            )}

            {/* Result line (DB -> App) */}
            <path
              d="M 112 24 L 500 24"
              fill="none"
              stroke={rowsReturned ? '#4A8550' : '#1D1B1822'}
              strokeWidth="2"
              strokeDasharray="5 5"
              className={rowsReturned ? 'animate-dash-flow' : ''}
            />
            {rowsReturned && (
              <MovingPacket path="M 112 24 L 500 24" color="#4A8550" durationSec={1.35} beginSec={0.5} radius={4} isPaused={isPaused} />
            )}

            <text x="306" y="10" textAnchor="middle" fontSize="9.5" fontFamily="JetBrains Mono, monospace" fill="#C25E28" opacity={querySent ? 1 : 0.35}>
              SELECT id, name, price FROM products
            </text>
            <text x="306" y="33" textAnchor="middle" fontSize="9.5" fontFamily="JetBrains Mono, monospace" fill="#34653A" opacity={rowsReturned ? 1 : 0.35}>
              {rowsReturned ? '6 rows returned (JSON)' : 'waiting for rows'}
            </text>
          </svg>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 flex-1 items-stretch">
          {/* Left column: Database + Query Result */}
          <div className="flex flex-col gap-3">
            <div className="bg-white/95 dark:bg-[#1E2027] border-2 border-[#C25E28]/60 rounded-xl p-3 shadow-xs transition-all duration-300">
              <div className="flex items-center justify-between mb-2">
                <span className="font-mono text-xs font-semibold text-[#1D1B18] dark:text-[#EFECE6]">
                  products
                </span>
                <span className="font-mono text-[11px] text-[#6B665D] dark:text-[#9E9A91] tabular-nums">
                  6 rows
                </span>
              </div>
              <table className="w-full text-left font-mono text-[11px] tabular-nums">
                <thead>
                  <tr className="text-[#787268] dark:text-[#9E9A91] border-b border-[#1D1B18]/10 dark:border-white/10">
                    <th className="py-1 pr-2">ID</th>
                    <th className="py-1 pr-2">NAME</th>
                    <th className="py-1 pr-2">CATEGORY</th>
                    <th className="py-1 pr-2 text-right">PRICE</th>
                    <th className="py-1 text-right">RATING</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#1D1B18]/6 dark:divide-white/6">
                  {SAMPLE_PRODUCTS.map((row, idx) => (
                    <tr
                      key={row.id}
                      style={{ transitionDelay: `${idx * 35}ms` }}
                      className={`transition-all duration-300 ${
                        querySent
                          ? 'bg-[#C25E28]/10 dark:bg-[#C25E28]/18 text-[#1D1B18] dark:text-[#EFECE6]'
                          : 'text-[#4A4640] dark:text-[#B5B0A6]'
                      }`}
                    >
                      <td className="py-1 pr-2">{row.id}</td>
                      <td className="py-1 pr-2 font-medium">{row.name}</td>
                      <td className="py-1 pr-2">{row.category}</td>
                      <td className="py-1 pr-2 text-right">${row.price}</td>
                      <td className="py-1 text-right">{row.rating.toFixed(1)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="bg-white/95 dark:bg-[#1E2027] border border-[#1D1B18]/20 dark:border-white/15 rounded-xl p-3 flex-1">
              <div className="flex items-center justify-between mb-2">
                <span className="font-mono text-xs font-semibold">result</span>
                <span className="font-mono text-[11px] text-[#6B665D] dark:text-[#9E9A91]">
                  {rowsReturned ? '6 rows returned' : querySent ? 'executing query…' : 'no query yet'}
                </span>
              </div>
              {rowsReturned ? (
                <div className="grid grid-cols-2 gap-1.5 font-mono text-[11px]">
                  {SAMPLE_PRODUCTS.map((row, idx) => (
                    <div
                      key={row.id}
                      style={{ animationDelay: `${idx * 45}ms` }}
                      className="animate-row-in flex items-center justify-between px-2 py-1 rounded bg-[#F5F2EB] dark:bg-[#262932]"
                    >
                      <span>{row.name}</span>
                      <span className="text-[#C25E28] font-semibold">${row.price}</span>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="h-20 flex items-center justify-center border border-dashed border-[#1D1B18]/18 dark:border-white/18 rounded-lg text-xs text-[#6B665D] dark:text-[#9E9A91]">
                  {querySent ? 'SELECT id, name, price FROM products;' : 'Run a query to fill the result'}
                </div>
              )}
            </div>
          </div>

          {/* Right column: App Browser Frame */}
          <div className="bg-white dark:bg-[#1A1C22] border-2 border-[#1D1B18] dark:border-white/25 rounded-xl overflow-hidden flex flex-col">
            <div className="px-3 py-2 border-b border-[#1D1B18]/12 dark:border-white/12 flex items-center gap-2 bg-[#F5F2EB] dark:bg-[#22252E]">
              <div className="flex items-center gap-1">
                <span className="w-2.5 h-2.5 rounded-full border border-[#1D1B18]/40 dark:border-white/30" />
                <span className="w-2.5 h-2.5 rounded-full border border-[#1D1B18]/40 dark:border-white/30" />
                <span className="w-2.5 h-2.5 rounded-full border border-[#1D1B18]/40 dark:border-white/30" />
              </div>
              <div className="flex-1 text-center font-mono text-[11px] text-[#5A564F] dark:text-[#A8A49B] bg-white dark:bg-[#181A20] rounded px-2 py-0.5 border border-[#1D1B18]/10 dark:border-white/10">
                shop.app/products
              </div>
            </div>

            <div className="p-4 flex-1 flex flex-col justify-between">
              <div>
                <div className="font-display font-semibold text-base mb-0.5">Products</div>
                <div className="text-xs text-[#6B665D] dark:text-[#9E9A91] mb-3">
                  {appRendered ? '6 items loaded from PostgreSQL' : querySent ? 'Waiting for result rows…' : 'Nothing loaded yet'}
                </div>

                {appRendered ? (
                  <div className="space-y-2">
                    {SAMPLE_PRODUCTS.slice(0, 4).map((p, idx) => (
                      <div
                        key={p.id}
                        style={{ animationDelay: `${idx * 65}ms` }}
                        className="animate-row-in flex items-center justify-between px-3 py-2 rounded-lg bg-[#F5F2EB] dark:bg-[#232630] border border-[#1D1B18]/10 dark:border-white/10 text-xs"
                      >
                        <div>
                          <div className="font-semibold text-[#1D1B18] dark:text-[#EFECE6]">{p.name}</div>
                          <div className="text-[11px] text-[#6B665D] dark:text-[#9E9A91]">{p.category} · ★ {p.rating}</div>
                        </div>
                        <span className="font-mono font-semibold text-[#C25E28] tabular-nums">${p.price}</span>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="space-y-2.5">
                    {[1, 2, 3, 4].map((slot) => (
                      <div
                        key={slot}
                        className={`flex items-center justify-between px-3 py-3 rounded-lg bg-[#F5F2EB]/70 dark:bg-white/5 border border-[#1D1B18]/8 dark:border-white/8 transition-opacity duration-300 ${
                          querySent ? 'opacity-90' : 'opacity-60'
                        }`}
                      >
                        <div className="flex items-center gap-2.5">
                          <div className="w-6 h-6 rounded-full bg-[#1D1B18]/10 dark:bg-white/10" />
                          <div className="w-24 h-2.5 rounded bg-[#1D1B18]/12 dark:bg-white/12" />
                        </div>
                        <div className="w-10 h-2.5 rounded bg-[#1D1B18]/10 dark:bg-white/10" />
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="mt-3 pt-2 border-t border-[#1D1B18]/8 dark:border-white/10 text-[11px] font-mono text-[#6B665D] dark:text-[#9E9A91] text-center">
                {appRendered ? '● Synced with products table' : 'Waiting for database response'}
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (lesson.visualId === 'sql-filter-sort') {
    return (
      <div className="flex flex-col h-full justify-between gap-4">
        <div className="flex flex-wrap items-center gap-3 bg-white/85 dark:bg-[#1E2027] border border-[#1D1B18]/12 dark:border-white/12 rounded-xl p-3 text-xs">
          <div className="flex items-center gap-1.5">
            <span className="text-[#6B665D] dark:text-[#9E9A91]">Category:</span>
            {(['All', 'Furniture', 'Lighting', 'Kitchen'] as const).map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setCategory(cat)}
                className={`px-2.5 py-1 rounded-md border font-medium transition-all duration-200 whitespace-nowrap shrink-0 cursor-pointer ${
                  category === cat
                    ? 'bg-[#C25E28] text-white border-[#C25E28] scale-[1.03]'
                    : 'bg-white dark:bg-[#252832] text-[#3F3C36] dark:text-[#C5C1B8] border-[#1D1B18]/12 dark:border-white/12'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          <label className="flex items-center gap-2">
            <span className="text-[#6B665D] dark:text-[#9E9A91] whitespace-nowrap">
              Max Price: <strong className="font-mono text-[#1D1B18] dark:text-[#EFECE6]">${maxPrice}</strong>
            </span>
            <input
              type="range"
              min={20}
              max={150}
              step={10}
              value={maxPrice}
              onChange={(e) => setMaxPrice(Number(e.target.value))}
              className="w-24 accent-[#C25E28] cursor-pointer"
            />
          </label>

          <label className="flex items-center gap-1.5">
            <span className="text-[#6B665D] dark:text-[#9E9A91]">Order:</span>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
              className="bg-white dark:bg-[#252832] border border-[#1D1B18]/15 dark:border-white/15 rounded-md px-2 py-1 font-mono text-xs cursor-pointer"
            >
              <option value="id">id ASC</option>
              <option value="price_asc">price ASC</option>
              <option value="price_desc">price DESC</option>
              <option value="rating_desc">rating DESC</option>
            </select>
          </label>

          <label className="flex items-center gap-1.5">
            <span className="text-[#6B665D] dark:text-[#9E9A91]">Limit:</span>
            <select
              value={limit}
              onChange={(e) => setLimit(Number(e.target.value))}
              className="bg-white dark:bg-[#252832] border border-[#1D1B18]/15 dark:border-white/15 rounded-md px-2 py-1 font-mono text-xs cursor-pointer"
            >
              {[1, 2, 3, 4, 6].map((n) => (
                <option key={n} value={n}>{n}</option>
              ))}
            </select>
          </label>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 flex-1">
          <div className="bg-white/95 dark:bg-[#1E2027] border border-[#1D1B18]/15 dark:border-white/15 rounded-xl p-3">
            <div className="flex justify-between mb-2 font-mono text-xs">
              <span className="font-semibold">Source: products</span>
              <span className="text-[#6B665D] dark:text-[#9E9A91] tabular-nums">{matchedIds.size} / 6 picked</span>
            </div>
            <table className="w-full text-left font-mono text-[11px] tabular-nums">
              <thead>
                <tr className="text-[#787268] dark:text-[#9E9A91] border-b border-[#1D1B18]/10 dark:border-white/10">
                  <th className="py-1">NAME</th>
                  <th className="py-1">CAT</th>
                  <th className="py-1 text-right">PRICE</th>
                  <th className="py-1 text-right">RATE</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#1D1B18]/6 dark:divide-white/6">
                {SAMPLE_PRODUCTS.map((row) => {
                  const picked = matchedIds.has(row.id);
                  return (
                    <tr
                      key={row.id}
                      className={`transition-all duration-300 ${
                        picked
                          ? 'bg-[#C25E28]/12 dark:bg-[#C25E28]/20 font-medium text-[#1D1B18] dark:text-[#EFECE6]'
                          : 'opacity-28 line-through'
                      }`}
                    >
                      <td className="py-1.5">{row.name}</td>
                      <td className="py-1.5">{row.category}</td>
                      <td className="py-1.5 text-right">${row.price}</td>
                      <td className="py-1.5 text-right">{row.rating.toFixed(1)}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          <div className="bg-white/95 dark:bg-[#1E2027] border-2 border-[#C25E28] rounded-xl p-3 flex flex-col justify-between">
            <div>
              <div className="flex justify-between mb-2 font-mono text-xs">
                <span className="font-semibold text-[#C25E28]">Query Result</span>
                <span className="tabular-nums">{queryOutput.results.length} row(s)</span>
              </div>
              {queryOutput.results.length === 0 ? (
                <div className="py-8 text-center text-xs text-[#6B665D] dark:text-[#9E9A91]">
                  No rows match your WHERE predicate. Try raising Max Price.
                </div>
              ) : (
                <table className="w-full text-left font-mono text-[11px] tabular-nums">
                  <thead>
                    <tr className="text-[#787268] dark:text-[#9E9A91] border-b border-[#1D1B18]/10 dark:border-white/10">
                      <th className="py-1">NAME</th>
                      <th className="py-1">CAT</th>
                      <th className="py-1 text-right">PRICE</th>
                      <th className="py-1 text-right">RATE</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#1D1B18]/6 dark:divide-white/6">
                    {queryOutput.results.map((row, idx) => (
                      <tr
                        key={`${row.id}-${category}-${maxPrice}-${sortBy}-${limit}`}
                        style={{ animationDelay: `${idx * 40}ms` }}
                        className="animate-row-in"
                      >
                        <td className="py-1.5 font-semibold">{row.name}</td>
                        <td className="py-1.5">{row.category}</td>
                        <td className="py-1.5 text-right text-[#C25E28] font-semibold">${row.price}</td>
                        <td className="py-1.5 text-right">{row.rating.toFixed(1)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
            <pre className="mt-3 p-2.5 rounded-lg bg-[#1F2024] text-[#EFECE6] text-[11px] font-mono overflow-x-auto leading-relaxed">
              {queryOutput.sql}
            </pre>
          </div>
        </div>
      </div>
    );
  }

  // sql-joins
  const activeJoin = stepIndex === 1 ? 'INNER' : joinType;
  const joinedRows = executeCustomerOrderJoin(SAMPLE_CUSTOMERS, SAMPLE_ORDERS, activeJoin);

  return (
    <div className="flex flex-col h-full justify-between gap-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="text-xs text-[#5A564F] dark:text-[#A8A49B]">
          Join key: <code className="font-mono font-semibold text-[#C25E28]">customers.id = orders.customer_id</code>
        </span>
        <div className="inline-flex p-0.5 rounded-lg bg-[#1D1B18]/8 dark:bg-white/10">
          {(['INNER', 'LEFT'] as const).map((type) => (
            <button
              key={type}
              type="button"
              onClick={() => setJoinType(type)}
              className={`px-3 py-1 text-xs font-mono font-medium rounded-md transition-all duration-200 whitespace-nowrap shrink-0 cursor-pointer ${
                activeJoin === type
                  ? 'bg-[#C25E28] text-white'
                  : 'text-[#4A4640] dark:text-[#C5C1B8]'
              }`}
            >
              {type} JOIN
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        <div className="bg-white/95 dark:bg-[#1E2027] border border-[#1D1B18]/15 dark:border-white/15 rounded-xl p-3">
          <div className="font-mono text-xs font-semibold mb-2">customers (left table)</div>
          <table className="w-full text-left font-mono text-[11px] tabular-nums">
            <thead>
              <tr className="text-[#787268] border-b border-[#1D1B18]/10">
                <th className="py-1">id</th>
                <th className="py-1">name</th>
                <th className="py-1">city</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#1D1B18]/6">
              {SAMPLE_CUSTOMERS.map((c) => {
                const dropped = activeJoin === 'INNER' && c.id === 3;
                return (
                  <tr key={c.id} className={`transition-opacity duration-300 ${dropped ? 'opacity-30 line-through' : ''}`}>
                    <td className="py-1 font-semibold text-[#C25E28]">{c.id}</td>
                    <td className="py-1">{c.name}</td>
                    <td className="py-1">{c.city}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        <div className="bg-white/95 dark:bg-[#1E2027] border border-[#1D1B18]/15 dark:border-white/15 rounded-xl p-3">
          <div className="font-mono text-xs font-semibold mb-2">orders (right table)</div>
          <table className="w-full text-left font-mono text-[11px] tabular-nums">
            <thead>
              <tr className="text-[#787268] border-b border-[#1D1B18]/10">
                <th className="py-1">order_id</th>
                <th className="py-1">customer_id</th>
                <th className="py-1">item</th>
                <th className="py-1 text-right">amount</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#1D1B18]/6">
              {SAMPLE_ORDERS.map((o) => (
                <tr key={o.orderId}>
                  <td className="py-1">{o.orderId}</td>
                  <td className="py-1 font-semibold text-[#C25E28]">{o.customerId}</td>
                  <td className="py-1">{o.item}</td>
                  <td className="py-1 text-right">${o.amount}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="bg-white/95 dark:bg-[#1E2027] border-2 border-[#C25E28] rounded-xl p-3">
        <div className="flex justify-between font-mono text-xs mb-2">
          <span className="font-semibold text-[#C25E28]">{activeJoin} JOIN Result</span>
          <span className="tabular-nums">{joinedRows.length} rows</span>
        </div>
        <table className="w-full text-left font-mono text-[11px] tabular-nums">
          <thead>
            <tr className="text-[#787268] border-b border-[#1D1B18]/10">
              <th className="py-1">name</th>
              <th className="py-1">city</th>
              <th className="py-1">order_id</th>
              <th className="py-1">item</th>
              <th className="py-1 text-right">amount</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#1D1B18]/6">
            {joinedRows.map((row, idx) => (
              <tr
                key={`${activeJoin}-${row.customerName}-${idx}`}
                style={{ animationDelay: `${idx * 45}ms` }}
                className={`animate-row-in ${row.orderId === null ? 'bg-[#D95D39]/10' : ''}`}
              >
                <td className="py-1.5 font-medium">{row.customerName}</td>
                <td className="py-1.5">{row.city}</td>
                <td className="py-1.5">{row.orderId ?? <span className="italic text-[#B84423]">NULL</span>}</td>
                <td className="py-1.5">{row.item ?? <span className="italic text-[#B84423]">NULL</span>}</td>
                <td className="py-1.5 text-right">{row.amount !== null ? `$${row.amount}` : <span className="italic text-[#B84423]">NULL</span>}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

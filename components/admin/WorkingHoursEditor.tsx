"use client";

const DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const TIMEZONES = ["Asia/Kolkata", "Asia/Dubai", "Asia/Singapore", "Europe/London", "America/New_York", "America/Los_Angeles"];

interface DayEntry {
  day: string;
  open: string;
  close: string;
  closed?: boolean;
}

interface WorkingHoursEditorProps {
  value: { timezone: string; days: DayEntry[] };
  onChange: (val: { timezone: string; days: DayEntry[] }) => void;
}

const DEFAULT_HOURS = {
  timezone: "Asia/Kolkata",
  days: DAYS.map((day) => ({ day, open: "09:00", close: "18:00", closed: false })),
};

export default function WorkingHoursEditor({ value, onChange }: WorkingHoursEditorProps) {
  const data = value?.days?.length ? value : DEFAULT_HOURS;

  const updateDay = (idx: number, field: keyof DayEntry, val: string | boolean) => {
    const updated = data.days.map((d, i) => i === idx ? { ...d, [field]: val } : d);
    onChange({ ...data, days: updated });
  };

  const applyToAll = (source: DayEntry) => {
    const updated = data.days.map((d) => ({ ...d, open: source.open, close: source.close }));
    onChange({ ...data, days: updated });
  };

  return (
    <div className="space-y-4">
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1.5">Timezone</label>
        <select
          value={data.timezone}
          onChange={(e) => onChange({ ...data, timezone: e.target.value })}
          className="w-full sm:w-64 px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
        >
          {TIMEZONES.map((tz) => <option key={tz} value={tz}>{tz}</option>)}
          <option value={data.timezone}>{data.timezone}</option>
        </select>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="text-gray-500 text-xs uppercase">
              <th className="text-left pb-2 pr-4 font-medium">Day</th>
              <th className="text-left pb-2 pr-4 font-medium">Opens</th>
              <th className="text-left pb-2 pr-4 font-medium">Closes</th>
              <th className="text-left pb-2 pr-4 font-medium">Closed</th>
              <th className="text-left pb-2 font-medium"></th>
            </tr>
          </thead>
          <tbody>
            {data.days.map((d, i) => (
              <tr key={d.day} className={`${d.closed ? "opacity-40" : ""}`}>
                <td className="py-1.5 pr-4 font-semibold w-12">{d.day}</td>
                <td className="py-1.5 pr-4">
                  <input
                    type="time"
                    value={d.open}
                    disabled={d.closed}
                    onChange={(e) => updateDay(i, "open", e.target.value)}
                    className="px-2 py-1 border border-gray-200 rounded text-sm focus:outline-none focus:ring-1 focus:ring-indigo-400 disabled:bg-gray-50"
                  />
                </td>
                <td className="py-1.5 pr-4">
                  <input
                    type="time"
                    value={d.close}
                    disabled={d.closed}
                    onChange={(e) => updateDay(i, "close", e.target.value)}
                    className="px-2 py-1 border border-gray-200 rounded text-sm focus:outline-none focus:ring-1 focus:ring-indigo-400 disabled:bg-gray-50"
                  />
                </td>
                <td className="py-1.5 pr-4">
                  <input
                    type="checkbox"
                    checked={!!d.closed}
                    onChange={(e) => updateDay(i, "closed", e.target.checked)}
                    className="w-4 h-4 rounded text-indigo-600"
                  />
                </td>
                <td className="py-1.5">
                  {!d.closed && (
                    <button
                      type="button"
                      onClick={() => applyToAll(d)}
                      className="text-xs text-indigo-500 hover:text-indigo-700"
                    >
                      Apply to all
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

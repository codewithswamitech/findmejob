import { Card } from "@/components/ui/card";

function splitLines(text: string) {
  return text.split(/\r?\n/);
}

export function TemplateDiff({
  published,
  draft,
}: {
  published: string;
  draft: string;
}) {
  const a = splitLines(published);
  const b = splitLines(draft);
  const max = Math.max(a.length, b.length);

  return (
    <Card>
      <h2 className="text-base font-semibold text-gray-900 dark:text-white">
        Diff (published vs draft)
      </h2>
      <div className="mt-3 overflow-x-auto">
        <table className="w-full text-xs">
          <thead>
            <tr className="border-b border-gray-200 dark:border-gray-800">
              <th className="px-2 py-2 text-left font-medium text-gray-600 dark:text-gray-300">
                Published
              </th>
              <th className="px-2 py-2 text-left font-medium text-gray-600 dark:text-gray-300">
                Draft
              </th>
            </tr>
          </thead>
          <tbody>
            {Array.from({ length: max }).map((_, idx) => {
              const left = a[idx] ?? "";
              const right = b[idx] ?? "";
              const changed = left !== right;

              return (
                <tr
                  key={idx}
                  className={`border-b border-gray-100 align-top dark:border-gray-900 ${
                    changed ? "bg-yellow-50 dark:bg-yellow-900/10" : ""
                  }`}
                >
                  <td className="whitespace-pre-wrap px-2 py-2 font-mono text-gray-800 dark:text-gray-200">
                    {left || " "}
                  </td>
                  <td className="whitespace-pre-wrap px-2 py-2 font-mono text-gray-800 dark:text-gray-200">
                    {right || " "}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </Card>
  );
}

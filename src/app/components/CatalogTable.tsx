import { Plus } from 'lucide-react';

interface CatalogItem {
  id: string;
  values: string[];
  checked?: boolean;
}

interface CatalogTableProps {
  title: string;
  columns: string[];
  items: CatalogItem[];
  buttonText: string;
}

export function CatalogTable({ title, columns, items, buttonText }: CatalogTableProps) {
  return (
    <div className="mb-6">
      <div className="flex justify-between items-center mb-2">
        <h4 className="text-gray-700">{title}</h4>
        <button className="bg-orange-500 text-white px-3 py-1.5 rounded hover:bg-orange-600 flex items-center gap-1 text-sm">
          <Plus size={14} />
          {buttonText}
        </button>
      </div>
      <div className="bg-gray-50 rounded p-4">
        <table className="w-full">
          <thead>
            <tr className="border-b">
              {columns.map((col, idx) => (
                <th key={idx} className="text-left py-2">{col}</th>
              ))}
              <th className="py-2"></th>
            </tr>
          </thead>
          <tbody>
            {items.map((item, itemIdx) => (
              <tr key={item.id} className={itemIdx < items.length - 1 ? "border-b" : ""}>
                {item.values.map((value, valIdx) => (
                  <td key={valIdx} className="py-2">
                    {valIdx === item.values.length - 1 ? (
                      <input type="checkbox" className="w-4 h-4" defaultChecked={item.checked} />
                    ) : (
                      <input 
                        type="text" 
                        defaultValue={value} 
                        className={`border border-gray-300 rounded px-2 py-1 ${valIdx === 0 ? 'w-full' : 'w-32'}`} 
                      />
                    )}
                  </td>
                ))}
                <td className="py-2 text-right">
                  <button className="text-red-600 hover:text-red-800">Eliminar</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

import React, { useEffect, useState } from 'react';
import { Upload, TableProperties, Trash2, Eye, FileSpreadsheet, Calendar, Users } from 'lucide-react';
import { apiRequest } from '../api/client';
import { UploadModal } from '../components/UploadModal';
import { ContactTable } from '../components/ContactTable';

interface DataList {
  id: number;
  name: string;
  source_filename: string;
  total_rows: number;
  valid_rows: number;
  created_at: string;
}

export const DataLists: React.FC = () => {
  const [lists, setLists] = useState<DataList[]>([]);
  const [loading, setLoading] = useState(true);
  const [isUploadOpen, setIsUploadOpen] = useState(false);
  const [selectedList, setSelectedList] = useState<{ id: number; name: string } | null>(null);
  const [contacts, setContacts] = useState<any[]>([]);
  const [loadingContacts, setLoadingContacts] = useState(false);

  const fetchLists = async () => {
    try {
      const data = await apiRequest<{ lists: DataList[] }>('/api/lists');
      setLists(data.lists || []);
    } catch (err) {
      console.error('Failed to fetch lists:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLists();
  }, []);

  const handleOpenList = async (list: DataList) => {
    setSelectedList({ id: list.id, name: list.name });
    setLoadingContacts(true);
    try {
      const data = await apiRequest<{ list: DataList; contacts: any[] }>(`/api/lists/${list.id}`);
      setContacts(data.contacts || []);
    } catch (err) {
      alert('Failed to load contacts: ' + (err as Error).message);
    } finally {
      setLoadingContacts(false);
    }
  };

  const handleDelete = async (id: number, e: React.MouseEvent) => {
    e.stopPropagation();
    if (!confirm('Are you sure you want to delete this data list and all its contacts?')) {
      return;
    }
    try {
      await apiRequest(`/api/lists/${id}`, { method: 'DELETE' });
      setLists((prev) => prev.filter((l) => l.id !== id));
      if (selectedList?.id === id) {
        setSelectedList(null);
      }
    } catch (err) {
      alert('Failed to delete list: ' + (err as Error).message);
    }
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="font-display text-xl font-bold text-ghost">Data Lists</h3>
          <p className="text-sm text-muted">Upload and manage Excel (.xlsx) and CSV contact lists</p>
        </div>
        <button
          onClick={() => setIsUploadOpen(true)}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-gradient-to-r from-turmeric to-amber-500 text-malt-dark font-semibold text-xs hover:brightness-105 transition-all shadow-glow-sm"
        >
          <Upload className="w-4 h-4 stroke-[2.5]" />
          <span>Upload Excel / CSV</span>
        </button>
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-24 text-muted text-sm gap-2">
          <span className="w-2 h-2 rounded-full bg-turmeric animate-ping" />
          <span>Loading contact lists...</span>
        </div>
      ) : lists.length === 0 ? (
        <div className="bg-malt/90 backdrop-blur-md rounded-2xl border border-white/[0.08] p-12 text-center space-y-3.5 shadow-card">
          <div className="w-12 h-12 rounded-xl bg-turmeric/10 border border-turmeric/20 flex items-center justify-center mx-auto text-turmeric shadow-glow-sm">
            <TableProperties className="w-6 h-6 stroke-[1.8]" />
          </div>
          <h4 className="font-display text-base font-bold text-ghost">No data lists uploaded yet</h4>
          <p className="text-xs text-muted max-w-sm mx-auto font-medium">
            Upload spreadsheets containing contacts. Dakiya auto-cleans typos, removes duplicates, and sorts A–Z by name.
          </p>
          <div className="pt-2">
            <button
              onClick={() => setIsUploadOpen(true)}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-gradient-to-r from-turmeric to-amber-500 text-malt-dark font-semibold text-xs hover:brightness-105 shadow-glow-sm"
            >
              <Upload className="w-3.5 h-3.5 stroke-[2.5]" />
              <span>Upload Your First File</span>
            </button>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {lists.map((list) => {
            const invalidCount = list.total_rows - list.valid_rows;
            const dateStr = new Date(list.created_at).toLocaleDateString('en-IN', {
              day: 'numeric',
              month: 'short',
              year: 'numeric',
            });

            return (
              <div
                key={list.id}
                onClick={() => handleOpenList(list)}
                className="bg-malt/90 backdrop-blur-md rounded-2xl border border-white/[0.08] p-5 hover:border-turmeric/40 hover:bg-malt-raised transition-all duration-200 cursor-pointer space-y-4 group relative shadow-card"
              >
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-lg bg-malt-raised border border-turmeric/20 flex items-center justify-center text-turmeric group-hover:bg-turmeric group-hover:text-malt-dark transition-colors">
                      <FileSpreadsheet className="w-5 h-5" />
                    </div>
                    <div>
                      <h4 className="font-display font-semibold text-ghost text-base group-hover:text-turmeric transition-colors line-clamp-1">
                        {list.name}
                      </h4>
                      <p className="text-xs text-muted font-mono truncate max-w-[180px]">
                        {list.source_filename}
                      </p>
                    </div>
                  </div>
                  <button
                    onClick={(e) => handleDelete(list.id, e)}
                    className="p-1.5 rounded-lg text-muted hover:text-imperial hover:bg-imperial/10 transition-colors"
                    title="Delete list"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>

                <div className="flex items-center justify-between text-xs pt-2 border-t border-turmeric/10">
                  <div className="flex items-center gap-1.5 text-muted">
                    <Users className="w-3.5 h-3.5 text-turmeric" />
                    <span>
                      <strong className="text-ghost">{list.valid_rows}</strong> valid / {list.total_rows} total
                    </span>
                  </div>
                  {invalidCount > 0 && (
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-mono bg-imperial/10 text-imperial border border-imperial/20">
                      {invalidCount} warnings
                    </span>
                  )}
                </div>

                <div className="flex items-center justify-between text-[11px] text-muted pt-1">
                  <span className="flex items-center gap-1">
                    <Calendar className="w-3 h-3 text-muted" />
                    {dateStr}
                  </span>
                  <span className="text-turmeric flex items-center gap-1 font-medium group-hover:translate-x-0.5 transition-transform">
                    <span>Inspect</span>
                    <Eye className="w-3 h-3" />
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Upload Modal */}
      <UploadModal
        isOpen={isUploadOpen}
        onClose={() => setIsUploadOpen(false)}
        onSuccess={fetchLists}
      />

      {/* Contact Inspection Drawer */}
      {selectedList && (
        <ContactTable
          listName={selectedList.name}
          contacts={contacts}
          isOpen={true}
          onClose={() => setSelectedList(null)}
        />
      )}
    </div>
  );
};

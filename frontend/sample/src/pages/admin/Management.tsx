import React, { useState, useEffect } from 'react';
import { useAuth } from '../../hooks/useAuth';
import api from '../../utils/axios';
import { Building, Plus, Trash2, Edit } from 'lucide-react';
import { Card, CardHeader, CardTitle } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { Select } from '../../components/ui/Select';
import { Alert } from '../../components/ui/Alert';
import { Dialog } from '../../components/ui/Dialog';

export const Management: React.FC = () => {
  const { hasRole } = useAuth();
  const isAdmin = hasRole(['Corporate Administrator', 'Administrator']);

  const [activeTab, setActiveTab] = useState<'corporates' | 'regions' | 'districts' | 'stores'>('stores');
  const [data, setData] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState('');
  
  // Selection helpers (fetched from meta)
  const [metaRegions, setMetaRegions] = useState<any[]>([]);
  const [metaDistricts, setMetaDistricts] = useState<any[]>([]);

  // Dialog & Form controls
  const [isOpen, setIsOpen] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [editId, setEditId] = useState<number | null>(null);

  // Form Fields
  const [corpCode, setCorpCode] = useState('');
  const [corpName, setCorpName] = useState('');
  
  const [regionCode, setRegionCode] = useState('');
  const [regionName, setRegionName] = useState('');
  const [regionManager, setRegionManager] = useState('');

  const [distRegionId, setDistRegionId] = useState('');
  const [distCode, setDistCode] = useState('');
  const [distName, setDistName] = useState('');
  const [distManager, setDistManager] = useState('');

  const [storeDistId, setStoreDistId] = useState('');
  const [storeCode, setStoreCode] = useState('');
  const [storeName, setStoreName] = useState('');
  const [storeCity, setStoreCity] = useState('');
  const [storeAddress, setStoreAddress] = useState('');
  const [storeManager, setStoreManager] = useState('');

  const loadData = async () => {
    setLoading(true);
    setMessage('');
    try {
      // 1. Fetch current tab listing
      const res = await api.get(`/api/management/${activeTab}`);
      setData(res.data);

      // 2. Fetch metadata if needed for dropdown inputs
      const metaRes = await api.get('/api/meta');
      setMetaRegions(metaRes.data.regions);
      setMetaDistricts(metaRes.data.districts);
    } catch (err) {
      console.error(err);
      setMessage('Failed to load management assets');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [activeTab]);

  const handleCreateOpen = () => {
    setIsEditing(false);
    setEditId(null);
    // Reset fields
    setCorpCode(''); setCorpName('');
    setRegionCode(''); setRegionName(''); setRegionManager('');
    setDistRegionId(''); setDistCode(''); setDistName(''); setDistManager('');
    setStoreDistId(''); setStoreCode(''); setStoreName(''); setStoreCity(''); setStoreAddress(''); setStoreManager('');
    setIsOpen(true);
  };

  const handleEditOpen = (item: any) => {
    setIsEditing(true);
    setEditId(item.id);
    if (activeTab === 'corporates') {
      setCorpCode(item.corporate_code);
      setCorpName(item.corporate_name);
    } else if (activeTab === 'regions') {
      setRegionCode(item.region_code);
      setRegionName(item.region_name);
      setRegionManager(item.manager_name || '');
    } else if (activeTab === 'districts') {
      setDistRegionId(item.region_id.toString());
      setDistCode(item.district_code);
      setDistName(item.district_name);
      setDistManager(item.manager_name || '');
    } else if (activeTab === 'stores') {
      setStoreDistId(item.district_id.toString());
      setStoreCode(item.store_code);
      setStoreName(item.store_name);
      setStoreCity(item.city || '');
      setStoreAddress(item.address || '');
      setStoreManager(item.manager_name || '');
    }
    setIsOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setMessage('');
    
    let payload = {};
    if (activeTab === 'corporates') {
      payload = { corporate_code: corpCode, corporate_name: corpName };
    } else if (activeTab === 'regions') {
      payload = { region_code: regionCode, region_name: regionName, manager_name: regionManager };
    } else if (activeTab === 'districts') {
      payload = { region_id: parseInt(distRegionId), district_code: distCode, district_name: distName, manager_name: distManager };
    } else if (activeTab === 'stores') {
      payload = { district_id: parseInt(storeDistId), store_code: storeCode, store_name: storeName, city: storeCity, address: storeAddress, manager_name: storeManager };
    }

    try {
      if (isEditing && editId) {
        await api.put(`/api/management/${activeTab}/${editId}`, payload);
        setMessage('Asset updated successfully!');
      } else {
        await api.post(`/api/management/${activeTab}`, payload);
        setMessage('Asset created successfully!');
      }
      setIsOpen(false);
      loadData();
    } catch (err: any) {
      setMessage(err.response?.data?.detail || 'Failed to save asset. Check your data inputs.');
    }
  };

  const handleDelete = async (id: number) => {
    if (!window.confirm('Are you sure you want to delete this asset? This operation cannot be reverted.')) return;
    setMessage('');
    try {
      await api.delete(`/api/management/${activeTab}/${id}`);
      setMessage('Asset deleted successfully!');
      loadData();
    } catch (err) {
      setMessage('Cannot delete this asset: it may have linked active stores/districts.');
    }
  };

  if (!isAdmin) {
    return (
      <Alert variant="error" title="Access Denied">
        You do not have administrative privileges to manage corporate structure.
      </Alert>
    );
  }

  return (
    <div className="space-y-6 pb-10">
      
      {/* Title */}
      <Card>
        <CardHeader className="border-b-0 pb-0">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 w-full">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-orange-500/10 dark:bg-orange-500/20 text-orange-500 flex items-center justify-center">
                <Building size={20} />
              </div>
              <div>
                <CardTitle>Hierarchy & Scope Configuration</CardTitle>
                <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider mt-0.5">Configure regions, districts, and stores</p>
              </div>
            </div>
            
            <Button
              onClick={handleCreateOpen}
              leftIcon={<Plus size={16} />}
              size="sm"
            >
              Add {activeTab.slice(0, -1)}
            </Button>
          </div>
        </CardHeader>
      </Card>

      {message && (
        <Alert variant={message.includes('successfully') ? 'success' : 'error'} onClose={() => setMessage('')}>
          {message}
        </Alert>
      )}

      {/* Tabs */}
      <div className="flex gap-2 border-b border-slate-100 dark:border-slate-800 pb-px">
        {['corporates', 'regions', 'districts', 'stores'].map((tab: any) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`px-4 py-2 text-xs md:text-sm font-bold tracking-wide transition-all border-b-2 uppercase ${
              activeTab === tab
                ? 'border-blue-500 text-blue-600 dark:text-blue-400'
                : 'border-transparent text-slate-400 hover:text-slate-600'
            }`}
          >
            {tab}
          </button>
        ))}
      </div>

      {/* Data Grid */}
      <div>
        {loading ? (
          <div className="flex flex-col items-center justify-center py-20">
            <div className="w-10 h-10 border-4 border-orange-500 border-t-transparent rounded-full animate-spin"></div>
            <p className="mt-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">Syncing Corporate database...</p>
          </div>
        ) : (
          <div className="overflow-x-auto border border-slate-100 dark:border-slate-800 rounded-2xl shadow-sm bg-white dark:bg-slate-900">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50/75 dark:bg-slate-950/40 border-b border-slate-100 dark:border-slate-800">
                  <th className="px-5 py-3 text-[10px] font-bold text-slate-400 uppercase tracking-widest">ID</th>
                  <th className="px-5 py-3 text-[10px] font-bold text-slate-400 uppercase tracking-widest">Code</th>
                  <th className="px-5 py-3 text-[10px] font-bold text-slate-400 uppercase tracking-widest">Name</th>
                  {activeTab !== 'corporates' && (
                    <th className="px-5 py-3 text-[10px] font-bold text-slate-400 uppercase tracking-widest">Manager</th>
                  )}
                  <th className="px-5 py-3 text-[10px] font-bold text-slate-400 uppercase tracking-widest text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50 dark:divide-slate-800/40 text-xs">
                {data.map((item) => (
                  <tr key={item.id} className="hover:bg-slate-50/20">
                    <td className="px-5 py-3.5 font-bold text-slate-400">#{item.id}</td>
                    <td className="px-5 py-3.5 font-semibold">
                      <span className="px-2.5 py-0.5 rounded-md bg-slate-50 dark:bg-slate-950/60 border border-slate-100 dark:border-slate-800 font-mono text-[10px] font-bold uppercase tracking-wider">
                        {item.corporate_code || item.region_code || item.district_code || item.store_code}
                      </span>
                    </td>
                    <td className="px-5 py-3.5 font-bold text-slate-900 dark:text-white">
                      {item.corporate_name || item.region_name || item.district_name || item.store_name}
                      {activeTab === 'stores' && item.city && (
                        <p className="text-[10px] text-slate-400 mt-0.5">{item.city} - {item.address}</p>
                      )}
                    </td>
                    {activeTab !== 'corporates' && (
                      <td className="px-5 py-3.5 font-medium text-slate-600 dark:text-slate-400">{item.manager_name || 'N/A'}</td>
                    )}
                    <td className="px-5 py-3.5 text-right space-x-1.5 whitespace-nowrap">
                      <Button
                        onClick={() => handleEditOpen(item)}
                        variant="outline"
                        size="sm"
                        className="p-2 h-8 w-8"
                      >
                        <Edit size={12} />
                      </Button>
                      <Button
                        onClick={() => handleDelete(item.id)}
                        variant="ghost"
                        size="sm"
                        className="p-2 h-8 w-8 text-red-500 hover:bg-red-50 dark:hover:bg-red-950/20"
                      >
                        <Trash2 size={12} />
                      </Button>
                    </td>
                  </tr>
                ))}
                {data.length === 0 && (
                  <tr>
                    <td colSpan={5} className="text-center py-10 text-slate-400 font-semibold">No assets found in this category.</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Save Modal */}
      <Dialog
        isOpen={isOpen}
        onClose={() => setIsOpen(false)}
        title={isEditing ? `Edit ${activeTab.slice(0, -1)}` : `Create New ${activeTab.slice(0, -1)}`}
        description="Configure organizational structure parameters"
      >
        <form onSubmit={handleSave} className="space-y-4">
          
          {activeTab === 'corporates' && (
            <>
              <Input label="Corporate Code" value={corpCode} onChange={(e) => setCorpCode(e.target.value)} required />
              <Input label="Corporate Name" value={corpName} onChange={(e) => setCorpName(e.target.value)} required />
            </>
          )}

          {activeTab === 'regions' && (
            <>
              <Input label="Region Code" value={regionCode} onChange={(e) => setRegionCode(e.target.value)} required />
              <Input label="Region Name" value={regionName} onChange={(e) => setRegionName(e.target.value)} required />
              <Input label="Manager Name" value={regionManager} onChange={(e) => setRegionManager(e.target.value)} />
            </>
          )}

          {activeTab === 'districts' && (
            <>
              <Select
                label="Assign Region"
                value={distRegionId}
                onChange={(e) => setDistRegionId(e.target.value)}
                required
                options={metaRegions.map(r => ({ value: r.id, label: r.name }))}
              />
              <Input label="District Code" value={distCode} onChange={(e) => setDistCode(e.target.value)} required />
              <Input label="District Name" value={distName} onChange={(e) => setDistName(e.target.value)} required />
              <Input label="Manager Name" value={distManager} onChange={(e) => setDistManager(e.target.value)} />
            </>
          )}

          {activeTab === 'stores' && (
            <>
              <Select
                label="Assign District"
                value={storeDistId}
                onChange={(e) => setStoreDistId(e.target.value)}
                required
                options={metaDistricts.map(d => ({ value: d.id, label: d.name }))}
              />
              <Input label="Store Code" value={storeCode} onChange={(e) => setStoreCode(e.target.value)} required />
              <Input label="Store Name" value={storeName} onChange={(e) => setStoreName(e.target.value)} required />
              <Input label="City" value={storeCity} onChange={(e) => setStoreCity(e.target.value)} />
              <Input label="Address" value={storeAddress} onChange={(e) => setStoreAddress(e.target.value)} />
              <Input label="Manager Name" value={storeManager} onChange={(e) => setStoreManager(e.target.value)} />
            </>
          )}

          <div className="flex gap-2.5 pt-3 border-t border-slate-100 dark:border-slate-800">
            <Button type="submit" className="flex-1">
              Save Configuration
            </Button>
            <Button type="button" variant="outline" onClick={() => setIsOpen(false)}>
              Cancel
            </Button>
          </div>

        </form>
      </Dialog>

    </div>
  );
};
export default Management;

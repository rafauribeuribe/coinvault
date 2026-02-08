import { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { collectionAPI } from '../services/api';
import { ArrowLeft, Camera, X, Loader2 } from 'lucide-react';

const rarityOptions = [
  { value: 'unknown', label: 'Sin clasificar' },
  { value: 'common', label: 'Común' },
  { value: 'uncommon', label: 'Poco común' },
  { value: 'rare', label: 'Rara' },
  { value: 'very_rare', label: 'Muy rara' },
  { value: 'extremely_rare', label: 'Extremadamente rara' },
];

export default function EditItemPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const frontInputRef = useRef(null);
  const backInputRef = useRef(null);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [frontPreview, setFrontPreview] = useState(null);
  const [backPreview, setBackPreview] = useState(null);
  const [newFrontFile, setNewFrontFile] = useState(null);
  const [newBackFile, setNewBackFile] = useState(null);

  const [form, setForm] = useState({
    type: 'coin',
    country: '',
    year_exact: '',
    year_range_start: '',
    year_range_end: '',
    estimated_age: '',
    rarity: 'unknown',
    rarity_confidence: 'unknown',
    quantity: 1,
    denomination: '',
    material: '',
    condition_grade: '',
    comments: '',
  });

  useEffect(() => {
    loadItem();
  }, [id]);

  const loadItem = async () => {
    try {
      const data = await collectionAPI.get(id);
      const item = data.item;

      setForm({
        type: item.type || 'coin',
        country: item.country || '',
        year_exact: item.year_exact || '',
        year_range_start: item.year_range_start || '',
        year_range_end: item.year_range_end || '',
        estimated_age: item.estimated_age || '',
        rarity: item.rarity || 'unknown',
        rarity_confidence: item.rarity_confidence || 'unknown',
        quantity: item.quantity || 1,
        denomination: item.denomination || '',
        material: item.material || '',
        condition_grade: item.condition_grade || '',
        comments: item.comments || '',
      });

      if (item.image_front) setFrontPreview(`/uploads/${item.image_front}`);
      if (item.image_back) setBackPreview(`/uploads/${item.image_back}`);
    } catch {
      navigate('/');
    } finally {
      setLoading(false);
    }
  };

  const handleImageSelect = (side, e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const url = URL.createObjectURL(file);
    if (side === 'front') {
      setNewFrontFile(file);
      setFrontPreview(url);
    } else {
      setNewBackFile(file);
      setBackPreview(url);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);

    try {
      const formData = new FormData();
      Object.entries(form).forEach(([key, value]) => {
        if (value !== '' && value !== null && value !== undefined) {
          formData.append(key, value);
        }
      });

      if (newFrontFile) formData.append('image_front', newFrontFile);
      if (newBackFile) formData.append('image_back', newBackFile);

      await collectionAPI.update(id, formData);
      navigate(`/item/${id}`);
    } catch (err) {
      alert('Error al guardar: ' + err.message);
    } finally {
      setSaving(false);
    }
  };

  const updateForm = (key, value) => {
    setForm(prev => ({ ...prev, [key]: value }));
  };

  if (loading) {
    return (
      <div className="flex justify-center py-20">
        <div className="w-8 h-8 border-3 border-gold-400 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div className="flex items-center gap-3">
        <button onClick={() => navigate(-1)} className="text-vault-500 hover:text-vault-700">
          <ArrowLeft className="w-5 h-5" />
        </button>
        <h1 className="font-display text-2xl font-bold text-vault-900">Editar pieza</h1>
      </div>

      <form onSubmit={handleSubmit} className="space-y-5">
        {/* Images */}
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-vault-700 mb-2">Frente</label>
            {frontPreview ? (
              <div className="relative aspect-square rounded-xl overflow-hidden bg-vault-100">
                <img src={frontPreview} alt="Frente" className="w-full h-full object-cover" />
                <button
                  type="button"
                  onClick={() => frontInputRef.current?.click()}
                  className="absolute bottom-2 right-2 bg-black/50 text-white rounded-full p-2 hover:bg-black/70"
                >
                  <Camera className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <div className="upload-zone aspect-square" onClick={() => frontInputRef.current?.click()}>
                <Camera className="w-8 h-8 text-vault-400" />
                <span className="text-sm text-vault-500">Cambiar foto</span>
              </div>
            )}
            <input ref={frontInputRef} type="file" accept="image/*" onChange={(e) => handleImageSelect('front', e)} className="hidden" />
          </div>
          <div>
            <label className="block text-sm font-medium text-vault-700 mb-2">Reverso</label>
            {backPreview ? (
              <div className="relative aspect-square rounded-xl overflow-hidden bg-vault-100">
                <img src={backPreview} alt="Reverso" className="w-full h-full object-cover" />
                <button
                  type="button"
                  onClick={() => backInputRef.current?.click()}
                  className="absolute bottom-2 right-2 bg-black/50 text-white rounded-full p-2 hover:bg-black/70"
                >
                  <Camera className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <div className="upload-zone aspect-square" onClick={() => backInputRef.current?.click()}>
                <Camera className="w-8 h-8 text-vault-400" />
                <span className="text-sm text-vault-500">Agregar foto</span>
              </div>
            )}
            <input ref={backInputRef} type="file" accept="image/*" onChange={(e) => handleImageSelect('back', e)} className="hidden" />
          </div>
        </div>

        {/* Type */}
        <div>
          <label className="block text-sm font-medium text-vault-700 mb-1.5">Tipo *</label>
          <div className="flex gap-3">
            <button type="button" onClick={() => updateForm('type', 'coin')}
              className={`flex-1 py-3 rounded-lg font-medium text-sm border-2 transition-colors ${
                form.type === 'coin' ? 'border-gold-500 bg-gold-50 text-gold-800' : 'border-vault-200 text-vault-600'
              }`}
            >Moneda</button>
            <button type="button" onClick={() => updateForm('type', 'banknote')}
              className={`flex-1 py-3 rounded-lg font-medium text-sm border-2 transition-colors ${
                form.type === 'banknote' ? 'border-gold-500 bg-gold-50 text-gold-800' : 'border-vault-200 text-vault-600'
              }`}
            >Billete</button>
          </div>
        </div>

        {/* Country + Denomination */}
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-vault-700 mb-1.5">País</label>
            <input type="text" value={form.country} onChange={(e) => updateForm('country', e.target.value)}
              className="input-field" placeholder="Ej: España" />
          </div>
          <div>
            <label className="block text-sm font-medium text-vault-700 mb-1.5">Denominación</label>
            <input type="text" value={form.denomination} onChange={(e) => updateForm('denomination', e.target.value)}
              className="input-field" placeholder="Ej: 5 pesetas" />
          </div>
        </div>

        {/* Year */}
        <div>
          <label className="block text-sm font-medium text-vault-700 mb-1.5">Año</label>
          <div className="grid grid-cols-3 gap-3">
            <input type="number" value={form.year_exact} onChange={(e) => updateForm('year_exact', e.target.value)}
              className="input-field" placeholder="Exacto" />
            <input type="number" value={form.year_range_start} onChange={(e) => updateForm('year_range_start', e.target.value)}
              className="input-field" placeholder="Desde" />
            <input type="number" value={form.year_range_end} onChange={(e) => updateForm('year_range_end', e.target.value)}
              className="input-field" placeholder="Hasta" />
          </div>
        </div>

        {/* Material + Estimated age */}
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-vault-700 mb-1.5">Material</label>
            <input type="text" value={form.material} onChange={(e) => updateForm('material', e.target.value)}
              className="input-field" placeholder="Ej: Plata" />
          </div>
          <div>
            <label className="block text-sm font-medium text-vault-700 mb-1.5">Antigüedad estimada</label>
            <input type="text" value={form.estimated_age} onChange={(e) => updateForm('estimated_age', e.target.value)}
              className="input-field" placeholder="Ej: ~150 años" />
          </div>
        </div>

        {/* Rarity + Quantity */}
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-vault-700 mb-1.5">Rareza</label>
            <select value={form.rarity} onChange={(e) => updateForm('rarity', e.target.value)} className="input-field">
              {rarityOptions.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-vault-700 mb-1.5">Cantidad</label>
            <input type="number" min={1} value={form.quantity}
              onChange={(e) => updateForm('quantity', parseInt(e.target.value) || 1)} className="input-field" />
          </div>
        </div>

        {/* Condition */}
        <div>
          <label className="block text-sm font-medium text-vault-700 mb-1.5">Estado de conservación</label>
          <input type="text" value={form.condition_grade} onChange={(e) => updateForm('condition_grade', e.target.value)}
            className="input-field" placeholder="Ej: Bueno" />
        </div>

        {/* Comments */}
        <div>
          <label className="block text-sm font-medium text-vault-700 mb-1.5">Comentarios</label>
          <textarea value={form.comments} onChange={(e) => updateForm('comments', e.target.value)}
            className="input-field min-h-[80px] resize-y" placeholder="Notas personales..." />
        </div>

        {/* Submit */}
        <div className="flex gap-3 pt-2">
          <button type="submit" disabled={saving} className="btn-primary flex-1 flex items-center justify-center gap-2">
            {saving ? <><Loader2 className="w-4 h-4 animate-spin" />Guardando...</> : <>Guardar cambios</>}
          </button>
          <button type="button" onClick={() => navigate(`/item/${id}`)} className="btn-secondary">Cancelar</button>
        </div>
      </form>
    </div>
  );
}

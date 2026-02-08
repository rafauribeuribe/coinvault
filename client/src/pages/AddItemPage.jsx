import { useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { collectionAPI, aiAPI } from '../services/api';
import {
  Camera, Upload, Sparkles, Loader2, ArrowLeft, CheckCircle2,
  HelpCircle, Image as ImageIcon, X
} from 'lucide-react';

const rarityOptions = [
  { value: 'unknown', label: 'Sin clasificar' },
  { value: 'common', label: 'Común' },
  { value: 'uncommon', label: 'Poco común' },
  { value: 'rare', label: 'Rara' },
  { value: 'very_rare', label: 'Muy rara' },
  { value: 'extremely_rare', label: 'Extremadamente rara' },
];

export default function AddItemPage() {
  const navigate = useNavigate();
  const frontInputRef = useRef(null);
  const backInputRef = useRef(null);

  const [step, setStep] = useState(1); // 1: images, 2: form
  const [analyzing, setAnalyzing] = useState(false);
  const [saving, setSaving] = useState(false);

  const [frontPreview, setFrontPreview] = useState(null);
  const [backPreview, setBackPreview] = useState(null);
  const [frontFile, setFrontFile] = useState(null);
  const [backFile, setBackFile] = useState(null);
  const [uploadedFiles, setUploadedFiles] = useState({});

  const [aiSuggestions, setAiSuggestions] = useState(null);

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
    ai_summary: '',
    ai_history: '',
    ai_period: '',
    ai_context: '',
    ai_raw_analysis: '',
  });

  const handleImageSelect = (side, e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const url = URL.createObjectURL(file);
    if (side === 'front') {
      setFrontFile(file);
      setFrontPreview(url);
    } else {
      setBackFile(file);
      setBackPreview(url);
    }
  };

  const removeImage = (side) => {
    if (side === 'front') {
      setFrontFile(null);
      setFrontPreview(null);
    } else {
      setBackFile(null);
      setBackPreview(null);
    }
  };

  const handleAnalyze = async () => {
    if (!frontFile && !backFile) return;

    setAnalyzing(true);
    try {
      const formData = new FormData();
      if (frontFile) formData.append('image_front', frontFile);
      if (backFile) formData.append('image_back', backFile);

      const result = await aiAPI.analyze(formData);

      if (result.uploadedFiles) {
        setUploadedFiles(result.uploadedFiles);
      }

      if (result.analysis || result.mock) {
        const analysis = result.analysis;
        setAiSuggestions(analysis);

        // Pre-fill form with AI suggestions
        setForm(prev => ({
          ...prev,
          type: analysis.type || prev.type,
          country: analysis.country || prev.country,
          year_exact: analysis.year_estimate || prev.year_exact,
          year_range_start: analysis.year_range_start || prev.year_range_start,
          year_range_end: analysis.year_range_end || prev.year_range_end,
          estimated_age: analysis.estimated_age || prev.estimated_age,
          rarity: analysis.rarity || prev.rarity,
          rarity_confidence: analysis.rarity_confidence || prev.rarity_confidence,
          denomination: analysis.denomination || prev.denomination,
          material: analysis.material || prev.material,
          condition_grade: analysis.condition_description || prev.condition_grade,
          ai_summary: analysis.summary || prev.ai_summary,
          ai_history: analysis.history || prev.ai_history,
          ai_period: analysis.period || prev.ai_period,
          ai_context: analysis.historical_context || prev.ai_context,
          ai_raw_analysis: JSON.stringify(analysis),
        }));
      }

      setStep(2);
    } catch (err) {
      alert('Error al analizar: ' + err.message);
    } finally {
      setAnalyzing(false);
    }
  };

  const handleSkipAnalysis = () => {
    setStep(2);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);

    try {
      const formData = new FormData();

      // Add form fields
      Object.entries(form).forEach(([key, value]) => {
        if (value !== '' && value !== null && value !== undefined) {
          formData.append(key, value);
        }
      });

      // If we have uploaded files from analysis, reference them; otherwise attach files
      if (uploadedFiles.image_front) {
        formData.append('image_front_existing', uploadedFiles.image_front);
      } else if (frontFile) {
        formData.append('image_front', frontFile);
      }

      if (uploadedFiles.image_back) {
        formData.append('image_back_existing', uploadedFiles.image_back);
      } else if (backFile) {
        formData.append('image_back', backFile);
      }

      const result = await collectionAPI.create(formData);
      navigate(`/item/${result.item.id}`);
    } catch (err) {
      alert('Error al guardar: ' + err.message);
    } finally {
      setSaving(false);
    }
  };

  const updateForm = (key, value) => {
    setForm(prev => ({ ...prev, [key]: value }));
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div className="flex items-center gap-3">
        <button onClick={() => step === 1 ? navigate(-1) : setStep(1)} className="text-vault-500 hover:text-vault-700">
          <ArrowLeft className="w-5 h-5" />
        </button>
        <div>
          <h1 className="font-display text-2xl font-bold text-vault-900">Agregar pieza</h1>
          <p className="text-sm text-vault-500">
            {step === 1 ? 'Paso 1: Captura de imágenes' : 'Paso 2: Detalles de la pieza'}
          </p>
        </div>
      </div>

      {/* Progress */}
      <div className="flex gap-2">
        <div className={`h-1 flex-1 rounded-full ${step >= 1 ? 'bg-gold-500' : 'bg-vault-200'}`} />
        <div className={`h-1 flex-1 rounded-full ${step >= 2 ? 'bg-gold-500' : 'bg-vault-200'}`} />
      </div>

      {step === 1 && (
        <div className="space-y-5">
          {/* Image upload zones */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-vault-700 mb-2">Frente</label>
              {frontPreview ? (
                <div className="relative aspect-square rounded-xl overflow-hidden bg-vault-100">
                  <img src={frontPreview} alt="Frente" className="w-full h-full object-cover" />
                  <button
                    onClick={() => removeImage('front')}
                    className="absolute top-2 right-2 bg-black/50 text-white rounded-full p-1 hover:bg-black/70"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              ) : (
                <div className="upload-zone aspect-square" onClick={() => frontInputRef.current?.click()}>
                  <Camera className="w-8 h-8 text-vault-400" />
                  <span className="text-sm text-vault-500">Tomar o subir foto</span>
                </div>
              )}
              <input
                ref={frontInputRef}
                type="file"
                accept="image/*"
                capture="environment"
                onChange={(e) => handleImageSelect('front', e)}
                className="hidden"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-vault-700 mb-2">Reverso</label>
              {backPreview ? (
                <div className="relative aspect-square rounded-xl overflow-hidden bg-vault-100">
                  <img src={backPreview} alt="Reverso" className="w-full h-full object-cover" />
                  <button
                    onClick={() => removeImage('back')}
                    className="absolute top-2 right-2 bg-black/50 text-white rounded-full p-1 hover:bg-black/70"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              ) : (
                <div className="upload-zone aspect-square" onClick={() => backInputRef.current?.click()}>
                  <Camera className="w-8 h-8 text-vault-400" />
                  <span className="text-sm text-vault-500">Tomar o subir foto</span>
                </div>
              )}
              <input
                ref={backInputRef}
                type="file"
                accept="image/*"
                capture="environment"
                onChange={(e) => handleImageSelect('back', e)}
                className="hidden"
              />
            </div>
          </div>

          {/* AI Analysis info */}
          <div className="card p-4 bg-gold-50 border-gold-200">
            <div className="flex items-start gap-3">
              <Sparkles className="w-5 h-5 text-gold-600 mt-0.5 shrink-0" />
              <div>
                <h3 className="text-sm font-semibold text-gold-900">Análisis con IA</h3>
                <p className="text-xs text-gold-700 mt-0.5">
                  Sube al menos una imagen para que la IA identifique automáticamente tipo, país,
                  año, rareza y contexto histórico. Los resultados son sugerencias editables.
                </p>
              </div>
            </div>
          </div>

          {/* Action buttons */}
          <div className="flex gap-3">
            <button
              onClick={handleAnalyze}
              disabled={analyzing || (!frontFile && !backFile)}
              className="btn-primary flex-1 flex items-center justify-center gap-2"
            >
              {analyzing ? (
                <><Loader2 className="w-4 h-4 animate-spin" />Analizando con IA...</>
              ) : (
                <><Sparkles className="w-4 h-4" />Analizar con IA</>
              )}
            </button>
            <button onClick={handleSkipAnalysis} className="btn-secondary">
              Omitir
            </button>
          </div>
        </div>
      )}

      {step === 2 && (
        <form onSubmit={handleSubmit} className="space-y-5">
          {/* AI suggestions banner */}
          {aiSuggestions && (
            <div className="card p-4 bg-emerald-50 border-emerald-200">
              <div className="flex items-center gap-2 mb-1">
                <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                <span className="text-sm font-medium text-emerald-800">Análisis completado</span>
              </div>
              <p className="text-xs text-emerald-700">
                Los campos han sido pre-llenados con sugerencias de la IA.
                Puedes editar cualquier campo antes de guardar.
              </p>
            </div>
          )}

          {/* Type */}
          <div>
            <label className="block text-sm font-medium text-vault-700 mb-1.5">
              Tipo *
              {aiSuggestions?.type && <AiBadge />}
            </label>
            <div className="flex gap-3">
              <button
                type="button"
                onClick={() => updateForm('type', 'coin')}
                className={`flex-1 py-3 rounded-lg font-medium text-sm border-2 transition-colors ${
                  form.type === 'coin'
                    ? 'border-gold-500 bg-gold-50 text-gold-800'
                    : 'border-vault-200 text-vault-600 hover:border-vault-300'
                }`}
              >
                Moneda
              </button>
              <button
                type="button"
                onClick={() => updateForm('type', 'banknote')}
                className={`flex-1 py-3 rounded-lg font-medium text-sm border-2 transition-colors ${
                  form.type === 'banknote'
                    ? 'border-gold-500 bg-gold-50 text-gold-800'
                    : 'border-vault-200 text-vault-600 hover:border-vault-300'
                }`}
              >
                Billete
              </button>
            </div>
          </div>

          {/* Country + Denomination */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-vault-700 mb-1.5">
                País {aiSuggestions?.country && <AiBadge />}
              </label>
              <input
                type="text"
                value={form.country}
                onChange={(e) => updateForm('country', e.target.value)}
                className="input-field"
                placeholder="Ej: España, México..."
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-vault-700 mb-1.5">
                Denominación {aiSuggestions?.denomination && <AiBadge />}
              </label>
              <input
                type="text"
                value={form.denomination}
                onChange={(e) => updateForm('denomination', e.target.value)}
                className="input-field"
                placeholder="Ej: 5 pesetas"
              />
            </div>
          </div>

          {/* Year */}
          <div>
            <label className="block text-sm font-medium text-vault-700 mb-1.5">
              Año {aiSuggestions?.year_estimate && <AiBadge />}
            </label>
            <div className="grid grid-cols-3 gap-3">
              <div>
                <input
                  type="number"
                  value={form.year_exact}
                  onChange={(e) => updateForm('year_exact', e.target.value)}
                  className="input-field"
                  placeholder="Exacto"
                />
              </div>
              <div>
                <input
                  type="number"
                  value={form.year_range_start}
                  onChange={(e) => updateForm('year_range_start', e.target.value)}
                  className="input-field"
                  placeholder="Desde"
                />
              </div>
              <div>
                <input
                  type="number"
                  value={form.year_range_end}
                  onChange={(e) => updateForm('year_range_end', e.target.value)}
                  className="input-field"
                  placeholder="Hasta"
                />
              </div>
            </div>
          </div>

          {/* Material + Estimated age */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-vault-700 mb-1.5">
                Material {aiSuggestions?.material && <AiBadge />}
              </label>
              <input
                type="text"
                value={form.material}
                onChange={(e) => updateForm('material', e.target.value)}
                className="input-field"
                placeholder="Ej: Plata, Bronce..."
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-vault-700 mb-1.5">
                Antigüedad estimada {aiSuggestions?.estimated_age && <AiBadge />}
              </label>
              <input
                type="text"
                value={form.estimated_age}
                onChange={(e) => updateForm('estimated_age', e.target.value)}
                className="input-field"
                placeholder="Ej: ~150 años"
              />
            </div>
          </div>

          {/* Rarity + Quantity */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-vault-700 mb-1.5">
                Rareza {aiSuggestions?.rarity && <AiBadge />}
              </label>
              <select
                value={form.rarity}
                onChange={(e) => updateForm('rarity', e.target.value)}
                className="input-field"
              >
                {rarityOptions.map(o => (
                  <option key={o.value} value={o.value}>{o.label}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-vault-700 mb-1.5">Cantidad</label>
              <input
                type="number"
                min={1}
                value={form.quantity}
                onChange={(e) => updateForm('quantity', parseInt(e.target.value) || 1)}
                className="input-field"
              />
            </div>
          </div>

          {/* Condition */}
          <div>
            <label className="block text-sm font-medium text-vault-700 mb-1.5">
              Estado de conservación {aiSuggestions?.condition_description && <AiBadge />}
            </label>
            <input
              type="text"
              value={form.condition_grade}
              onChange={(e) => updateForm('condition_grade', e.target.value)}
              className="input-field"
              placeholder="Ej: Bueno, Regular, Desgastado..."
            />
          </div>

          {/* Comments */}
          <div>
            <label className="block text-sm font-medium text-vault-700 mb-1.5">Comentarios personales</label>
            <textarea
              value={form.comments}
              onChange={(e) => updateForm('comments', e.target.value)}
              className="input-field min-h-[80px] resize-y"
              placeholder="Notas sobre esta pieza, cómo la conseguiste, etc."
            />
          </div>

          {/* AI Summary preview */}
          {form.ai_summary && (
            <div className="card p-4 bg-vault-50">
              <div className="flex items-center gap-2 mb-2">
                <Sparkles className="w-4 h-4 text-gold-600" />
                <span className="text-sm font-medium text-vault-700">Resumen IA (editable)</span>
              </div>
              <textarea
                value={form.ai_summary}
                onChange={(e) => updateForm('ai_summary', e.target.value)}
                className="input-field text-sm min-h-[60px] resize-y"
              />
            </div>
          )}

          {/* Submit */}
          <div className="flex gap-3 pt-2">
            <button type="submit" disabled={saving} className="btn-primary flex-1 flex items-center justify-center gap-2">
              {saving ? (
                <><Loader2 className="w-4 h-4 animate-spin" />Guardando...</>
              ) : (
                <>Guardar en colección</>
              )}
            </button>
            <button type="button" onClick={() => navigate(-1)} className="btn-secondary">
              Cancelar
            </button>
          </div>
        </form>
      )}
    </div>
  );
}

function AiBadge() {
  return (
    <span className="inline-flex items-center gap-0.5 ml-1.5 text-[10px] text-amber-600 font-normal">
      <Sparkles className="w-2.5 h-2.5" />sugerido por IA
    </span>
  );
}

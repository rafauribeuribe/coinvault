import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { collectionAPI, aiAPI } from '../services/api';
import {
  ArrowLeft, Edit, Trash2, Coins, Banknote, MapPin, Calendar,
  Gem, Hash, MessageSquare, Sparkles, BookOpen, AlertTriangle,
  CheckCircle2, HelpCircle, Loader2
} from 'lucide-react';

const rarityLabels = {
  common: 'Común', uncommon: 'Poco común', rare: 'Rara',
  very_rare: 'Muy rara', extremely_rare: 'Extremadamente rara', unknown: 'Sin clasificar',
};

export default function ItemDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [item, setItem] = useState(null);
  const [loading, setLoading] = useState(true);
  const [deleting, setDeleting] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [generatingHistory, setGeneratingHistory] = useState(false);
  const [activeImage, setActiveImage] = useState('front');

  useEffect(() => {
    loadItem();
  }, [id]);

  const loadItem = async () => {
    try {
      const data = await collectionAPI.get(id);
      setItem(data.item);
    } catch {
      navigate('/');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async () => {
    setDeleting(true);
    try {
      await collectionAPI.delete(id);
      navigate('/');
    } catch (err) {
      alert('Error al eliminar: ' + err.message);
      setDeleting(false);
    }
  };

  const handleGenerateHistory = async () => {
    setGeneratingHistory(true);
    try {
      const result = await aiAPI.generateHistory({
        type: item.type,
        country: item.country,
        year_exact: item.year_exact,
        year_range_start: item.year_range_start,
        year_range_end: item.year_range_end,
        denomination: item.denomination,
        material: item.material,
      });

      if (result.success || result.mock) {
        const research = result.research || result.history;
        const formData = new FormData();
        formData.append('ai_history', research.history || '');
        formData.append('ai_period', research.period || '');
        formData.append('ai_context', research.historical_context || '');
        formData.append('ai_raw_analysis', JSON.stringify(research));

        await collectionAPI.update(id, formData);
        await loadItem();
      }
    } catch (err) {
      alert('Error al generar historia: ' + err.message);
    } finally {
      setGeneratingHistory(false);
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center py-20">
        <div className="w-8 h-8 border-3 border-gold-400 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!item) return null;

  const year = item.year_exact
    || (item.year_range_start && item.year_range_end
      ? `${item.year_range_start}–${item.year_range_end}`
      : item.year_range_start || 'Desconocido');

  const hasFrontImage = !!item.image_front;
  const hasBackImage = !!item.image_back;

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Back + actions */}
      <div className="flex items-center justify-between">
        <button onClick={() => navigate(-1)} className="flex items-center gap-1.5 text-sm text-vault-600 hover:text-vault-900">
          <ArrowLeft className="w-4 h-4" />
          Volver
        </button>
        <div className="flex items-center gap-2">
          <Link to={`/item/${id}/edit`} className="btn-secondary flex items-center gap-1.5 text-sm py-2 px-3">
            <Edit className="w-4 h-4" />
            Editar
          </Link>
          <button
            onClick={() => setShowDeleteConfirm(true)}
            className="flex items-center gap-1.5 text-sm text-red-500 hover:text-red-700 py-2 px-3"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Delete confirm modal */}
      {showDeleteConfirm && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl p-6 max-w-sm w-full space-y-4">
            <div className="flex items-center gap-3">
              <AlertTriangle className="w-6 h-6 text-red-500" />
              <h3 className="font-semibold text-vault-900">Eliminar pieza</h3>
            </div>
            <p className="text-sm text-vault-600">
              ¿Seguro que quieres eliminar esta pieza? Esta acción no se puede deshacer.
            </p>
            <div className="flex gap-3 justify-end">
              <button onClick={() => setShowDeleteConfirm(false)} className="btn-secondary text-sm py-2">Cancelar</button>
              <button onClick={handleDelete} disabled={deleting} className="btn-danger text-sm py-2">
                {deleting ? 'Eliminando...' : 'Eliminar'}
              </button>
            </div>
          </div>
        </div>
      )}

      <div className="grid md:grid-cols-2 gap-6">
        {/* Images */}
        <div className="space-y-3">
          <div className="card aspect-square overflow-hidden bg-vault-100">
            {(activeImage === 'front' && hasFrontImage) || (activeImage === 'back' && hasBackImage) ? (
              <img
                src={`/uploads/${activeImage === 'front' ? item.image_front : item.image_back}`}
                alt={`${activeImage === 'front' ? 'Frente' : 'Reverso'}`}
                className="w-full h-full object-contain"
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center">
                {item.type === 'coin' ? (
                  <Coins className="w-24 h-24 text-vault-300" />
                ) : (
                  <Banknote className="w-24 h-24 text-vault-300" />
                )}
              </div>
            )}
          </div>
          {(hasFrontImage || hasBackImage) && (
            <div className="flex gap-2">
              {hasFrontImage && (
                <button
                  onClick={() => setActiveImage('front')}
                  className={`flex-1 py-2 text-sm rounded-lg font-medium transition-colors ${
                    activeImage === 'front' ? 'bg-gold-100 text-gold-800' : 'bg-vault-100 text-vault-600 hover:bg-vault-200'
                  }`}
                >
                  Frente
                </button>
              )}
              {hasBackImage && (
                <button
                  onClick={() => setActiveImage('back')}
                  className={`flex-1 py-2 text-sm rounded-lg font-medium transition-colors ${
                    activeImage === 'back' ? 'bg-gold-100 text-gold-800' : 'bg-vault-100 text-vault-600 hover:bg-vault-200'
                  }`}
                >
                  Reverso
                </button>
              )}
            </div>
          )}
        </div>

        {/* Details */}
        <div className="space-y-4">
          <div>
            <div className="flex items-center gap-2 mb-1">
              {item.type === 'coin' ? (
                <Coins className="w-5 h-5 text-gold-600" />
              ) : (
                <Banknote className="w-5 h-5 text-gold-600" />
              )}
              <span className="text-sm text-vault-500">{item.type === 'coin' ? 'Moneda' : 'Billete'}</span>
            </div>
            <h1 className="font-display text-2xl font-bold text-vault-900">
              {item.denomination || (item.type === 'coin' ? 'Moneda' : 'Billete')}
            </h1>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <InfoBlock icon={MapPin} label="País" value={item.country || 'Desconocido'} />
            <InfoBlock icon={Calendar} label="Año" value={year} />
            <InfoBlock icon={Gem} label="Rareza" value={rarityLabels[item.rarity] || 'Sin clasificar'}
              extra={item.rarity_confidence === 'estimated' && (
                <span className="badge-estimated text-[10px] mt-0.5">
                  <HelpCircle className="w-2.5 h-2.5 mr-0.5" />estimada por IA
                </span>
              )}
            />
            <InfoBlock icon={Hash} label="Cantidad" value={`${item.quantity} en colección`} />
          </div>

          {item.material && (
            <div className="bg-vault-50 rounded-lg p-3">
              <span className="text-xs text-vault-500">Material:</span>
              <span className="ml-2 text-sm font-medium text-vault-800">{item.material}</span>
            </div>
          )}

          {item.estimated_age && (
            <div className="bg-vault-50 rounded-lg p-3">
              <span className="text-xs text-vault-500">Antigüedad estimada:</span>
              <span className="ml-2 text-sm font-medium text-vault-800">{item.estimated_age}</span>
            </div>
          )}

          {item.comments && (
            <div className="bg-vault-50 rounded-lg p-3">
              <div className="flex items-center gap-1.5 mb-1">
                <MessageSquare className="w-3.5 h-3.5 text-vault-500" />
                <span className="text-xs font-medium text-vault-500">Comentarios personales</span>
              </div>
              <p className="text-sm text-vault-700">{item.comments}</p>
            </div>
          )}
        </div>
      </div>

      {/* AI Summary */}
      {item.ai_summary && (
        <div className="card p-5">
          <div className="flex items-center gap-2 mb-3">
            <Sparkles className="w-5 h-5 text-gold-600" />
            <h2 className="font-display text-lg font-semibold text-vault-900">Resumen IA</h2>
            <span className="badge-estimated text-[10px]">Generado por IA</span>
          </div>
          <p className="text-sm text-vault-700 leading-relaxed">{item.ai_summary}</p>
        </div>
      )}

      {/* AI Historical Research */}
      {item.ai_history ? (
        <div className="card p-5">
          <div className="flex items-center gap-2 mb-3">
            <BookOpen className="w-5 h-5 text-gold-600" />
            <h2 className="font-display text-lg font-semibold text-vault-900">Investigación Histórica</h2>
            <span className="badge-estimated text-[10px]">Generado por IA</span>
          </div>
          <div className="space-y-3">
            <p className="text-sm text-vault-700 leading-relaxed whitespace-pre-line">{item.ai_history}</p>

            {item.ai_period && (
              <div className="bg-gold-50 rounded-lg p-3 border border-gold-200">
                <span className="text-xs font-medium text-gold-700">Periodo de circulación:</span>
                <p className="text-sm text-gold-900 mt-0.5">{item.ai_period}</p>
              </div>
            )}

            {item.ai_context && (
              <div className="bg-blue-50 rounded-lg p-3 border border-blue-200">
                <span className="text-xs font-medium text-blue-700">Contexto histórico:</span>
                <p className="text-sm text-blue-900 mt-0.5">{item.ai_context}</p>
              </div>
            )}
          </div>

          {/* Confidence indicator */}
          <div className="mt-4 pt-3 border-t border-vault-100 flex items-start gap-2">
            <HelpCircle className="w-4 h-4 text-vault-400 mt-0.5 shrink-0" />
            <p className="text-xs text-vault-400 leading-relaxed">
              Esta información fue generada por inteligencia artificial y puede contener inexactitudes.
              Los datos marcados como "estimados" son sugerencias basadas en análisis visual y no deben
              considerarse definitivos. Consulte fuentes especializadas para confirmar.
            </p>
          </div>
        </div>
      ) : (
        <div className="card p-5 text-center">
          <BookOpen className="w-10 h-10 text-vault-300 mx-auto mb-3" />
          <h3 className="font-medium text-vault-700 mb-1">Investigación histórica</h3>
          <p className="text-sm text-vault-500 mb-4">
            Genera un análisis histórico detallado usando inteligencia artificial
          </p>
          <button
            onClick={handleGenerateHistory}
            disabled={generatingHistory}
            className="btn-primary inline-flex items-center gap-2"
          >
            {generatingHistory ? (
              <><Loader2 className="w-4 h-4 animate-spin" />Investigando...</>
            ) : (
              <><Sparkles className="w-4 h-4" />Generar investigación</>
            )}
          </button>
        </div>
      )}

      {/* Registration info */}
      <div className="text-xs text-vault-400 text-center">
        Registrado el {new Date(item.created_at).toLocaleDateString('es-ES', {
          year: 'numeric', month: 'long', day: 'numeric'
        })}
        {item.updated_at !== item.created_at && (
          <> &middot; Actualizado el {new Date(item.updated_at).toLocaleDateString('es-ES', {
            year: 'numeric', month: 'long', day: 'numeric'
          })}</>
        )}
      </div>
    </div>
  );
}

function InfoBlock({ icon: Icon, label, value, extra }) {
  return (
    <div className="bg-vault-50 rounded-lg p-3">
      <div className="flex items-center gap-1.5 mb-0.5">
        <Icon className="w-3.5 h-3.5 text-vault-400" />
        <span className="text-xs text-vault-500">{label}</span>
      </div>
      <p className="text-sm font-medium text-vault-800">{value}</p>
      {extra}
    </div>
  );
}

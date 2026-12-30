import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useLocalizedField } from '../lib/i18n-utils';
import { motion, AnimatePresence } from 'motion/react';
import { X, Loader2, CheckCircle2, Calendar, MapPin, User, Mail, Phone, Ticket, ChevronDown, AlertCircle } from 'lucide-react';
import { Event, Reservation } from '../types';
import { toAmount } from '../lib/access';
import { PaymentBox } from './PaymentBox';
import { db, collection, addDoc, serverTimestamp } from '../firebase';

interface ReservationModalProps {
  isOpen: boolean;
  onClose: () => void;
  events: Event[];
  selectedEventId?: string;
}

export default function ReservationModal({ isOpen, onClose, events, selectedEventId }: ReservationModalProps) {
  const { t } = useTranslation();
  const getLocalized = useLocalizedField();
  const [loading, setLoading] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  const [formData, setFormData] = useState({
    eventId: selectedEventId || (events.length > 0 ? events[0].id : ''),
    userName: '',
    userEmail: '',
    userPhone: '',
    ticketType: 'Standard'
  });

  // Update eventId if selectedEventId changes
  React.useEffect(() => {
    if (selectedEventId) {
      setFormData(prev => ({ ...prev, eventId: selectedEventId }));
    }
  }, [selectedEventId]);

  const selectedEvent = events.find(e => e.id === formData.eventId);

  // Le premier type de billet est choisi d'office quand l'événement en propose plusieurs.
  const ticket = selectedEvent?.ticketTypes?.length ? selectedEvent.ticketTypes.find(x => x.name === formData.ticketType) || selectedEvent.ticketTypes[0] : undefined;
  const ticketName = ticket?.name || 'Standard';
  const amountToPay = toAmount(ticket ? ticket.price : selectedEvent?.price);

  const handleFinalizeReservation = async () => {
    try {
      const reservation: Omit<Reservation, 'id'> = {
        eventId: formData.eventId,
        eventTitle: selectedEvent?.title || 'Unknown Event',
        userName: formData.userName,
        userEmail: formData.userEmail,
        userPhone: formData.userPhone,
        ticketType: ticketName,
        status: 'pending',
        createdAt: serverTimestamp()
      };

      await addDoc(collection(db, 'reservations'), reservation);
      setSuccess(true);
      setTimeout(() => {
        setSuccess(false);
        onClose();
        setFormData({
          eventId: selectedEventId || (events.length > 0 ? events[0].id : ''),
          userName: '',
          userEmail: '',
          userPhone: '',
          ticketType: 'Standard'
        });
      }, 3000);
    } catch (err) {
      console.error("Error creating reservation:", err);
      setError(t('reservation_error') || 'Erreur lors de la réservation.');
    } finally {
      setLoading(null);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (amountToPay > 0) return; // le paiement se lance avec son propre bouton
    setLoading(t('processing'));
    await handleFinalizeReservation();
  };

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
        <motion.div
          initial={{ opacity: 0, scale: 0.9, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.9, y: 20 }}
          className="bg-white w-full max-w-2xl overflow-y-auto max-h-[90vh] shadow-2xl relative"
        >
          <button 
            onClick={onClose}
            className="absolute top-6 right-6 text-gray-400 hover:text-black transition-colors z-10"
          >
            <X size={24} />
          </button>

          <div className="grid md:grid-cols-5 h-full min-h-[500px]">
            {/* Left Side - Info */}
            <div className="md:col-span-2 bg-burgundy text-white p-8 flex flex-col justify-between">
              <div>
                <h2 className="text-3xl font-serif mb-6">{t('reservation')}</h2>
                <p className="text-burgundy-light text-sm leading-relaxed mb-8">
                  {amountToPay > 0 ? "Achetez votre billet en quelques clics en ligne." : t('reservation_desc')}
                </p>
              </div>

              {selectedEvent && (
                <div className="space-y-4">
                  <div className="flex items-center gap-3 text-sm">
                    <Calendar size={16} className="text-gold" />
                    <span>{selectedEvent.date}</span>
                  </div>
                  <div className="flex items-center gap-3 text-sm">
                    <MapPin size={16} className="text-gold" />
                    <span>{selectedEvent.location}</span>
                  </div>
                </div>
              )}
            </div>

            {/* Right Side - Form */}
            <div className="md:col-span-3 p-8">
              {success ? (
                <div className="h-full flex flex-col items-center justify-center text-center py-12">
                  <motion.div
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    className="w-20 h-20 bg-green-100 text-green-600 rounded-full flex items-center justify-center mb-6"
                  >
                    <CheckCircle2 size={40} />
                  </motion.div>
                  <h3 className="text-2xl font-serif mb-2">{amountToPay > 0 ? "Transaction réussie !" : t('request_sent')}</h3>
                  <p className="text-gray-500 text-sm">
                    {amountToPay > 0 ? "Votre place est validée." : t('reservation_success_desc')}
                  </p>
                </div>
              ) : (
                <><form id="reservation" onSubmit={handleSubmit} className="space-y-4">
                  <div>
                    <label className="block text-[10px] uppercase tracking-widest font-bold text-gray-400 mb-1">
                       {t('event')}
                    </label>
                    {error && (
                      <div className="mb-3 p-3 bg-red-50 text-red-500 text-[10px] font-bold uppercase tracking-widest rounded flex items-center gap-2">
                        <X size={12} /> {error}
                      </div>
                    )}
                    <div className="relative">
                      <select
                        required
                        value={formData.eventId}
                        onChange={(e) => setFormData({ ...formData, eventId: e.target.value })}
                        className="w-full bg-gray-50 border border-gray-100 px-4 py-2.5 rounded focus:outline-none focus:border-gold transition-colors appearance-none text-sm"
                      >
                        <option value="" disabled>{t('select_event')}</option>
                        {events.map(event => (
                          <option key={event.id} value={event.id}>{getLocalized(event, 'title')}</option>
                        ))}
                      </select>
                      <ChevronDown size={14} className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[10px] uppercase tracking-widest font-bold text-gray-400 mb-1">
                        {t('full_name')}
                      </label>
                      <div className="relative">
                        <User size={14} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
                        <input
                          required
                          type="text"
                          value={formData.userName}
                          onChange={(e) => setFormData({ ...formData, userName: e.target.value })}
                          className="w-full bg-gray-50 border border-gray-100 pl-10 pr-4 py-2.5 rounded focus:outline-none focus:border-gold transition-colors text-sm"
                          placeholder="Jane Doe"
                        />
                      </div>
                    </div>
                    <div>
                      <label className="block text-[10px] uppercase tracking-widest font-bold text-gray-400 mb-1">
                        {t('phone')}
                      </label>
                      <div className="relative">
                        <Phone size={14} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
                        <input
                          required
                          type="tel"
                          value={formData.userPhone}
                          onChange={(e) => setFormData({ ...formData, userPhone: e.target.value })}
                          className="w-full bg-gray-50 border border-gray-100 pl-10 pr-4 py-2.5 rounded focus:outline-none focus:border-gold transition-colors text-sm"
                          placeholder="Ex: 6XXXXXXXX"
                        />
                      </div>
                    </div>
                  </div>

                  <div>
                    <label className="block text-[10px] uppercase tracking-widest font-bold text-gray-400 mb-1">
                      Email
                    </label>
                    <div className="relative">
                      <Mail size={14} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
                      <input
                        required
                        type="email"
                        value={formData.userEmail}
                        onChange={(e) => setFormData({ ...formData, userEmail: e.target.value })}
                        className="w-full bg-gray-50 border border-gray-100 pl-10 pr-4 py-2.5 rounded focus:outline-none focus:border-gold transition-colors text-sm"
                        placeholder="jane@example.com"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-[10px] uppercase tracking-widest font-bold text-gray-400 mb-1">
                      {t('reservation_type')}
                    </label>
                    <div className="relative mb-2">
                      <Ticket size={14} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
                      <select
                        required
                        value={ticketName}
                        onChange={(e) => setFormData({ ...formData, ticketType: e.target.value })}
                        className="w-full bg-gray-50 border border-gray-100 pl-10 pr-10 py-2.5 rounded focus:outline-none focus:border-gold transition-colors appearance-none text-sm"
                      >
                        {selectedEvent?.ticketTypes && selectedEvent.ticketTypes.length > 0 ? (
                           selectedEvent.ticketTypes.map(t => (
                              <option key={t.name} value={t.name}>{t.name} ({t.price})</option>
                           ))
                        ) : (
                            <option value="Standard">Standard {selectedEvent?.price && selectedEvent.price !== 'Gratuit' ? `(${selectedEvent.price})` : ''}</option>
                        )}
                      </select>
                      <ChevronDown size={14} className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
                    </div>
                  </div>
                  
                  <div className="pt-2">
                      <div className="flex justify-between items-center mb-4 p-3 bg-gray-50 border border-gray-100 rounded">
                        <span className="text-xs uppercase tracking-widest font-bold text-gray-500">Total à payer</span>
                        <span className="text-xl font-serif text-burgundy">{amountToPay > 0 ? `${amountToPay} FCFA` : 'Gratuit'}</span>
                      </div>
                      
{amountToPay <= 0 && (
                      <button
                        disabled={loading !== null}
                        type="submit"
                        className="w-full bg-black text-white py-3 5 text-xs uppercase tracking-widest font-bold hover:bg-gold hover:text-black transition-all flex items-center justify-center gap-3 disabled:opacity-50"
                      >
                        {loading !== null ? (
                          <>
                            <Loader2 size={16} className="animate-spin" />
                            {loading}
                          </>
                        ) : (
                          t('confirm_reservation')
                        )}
                      </button>
                      )}
                  </div>
                </form>
                {amountToPay > 0 && (
                  <PaymentBox key={`${formData.eventId}-${ticketName}`} item={{ kind: 'event', id: formData.eventId, ticket: ticketName }} amount={amountToPay}
                    buyer={{ name: formData.userName, email: formData.userEmail, phone: formData.userPhone }}
                    ready={() => (document.getElementById('reservation') as HTMLFormElement).reportValidity()}
                    onPaid={() => setSuccess(true)} />
                )}</>
              )}
            </div>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}

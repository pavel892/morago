import { useEffect, useState } from 'react';
import './translatorCalls.css';
import api from '../../services/api';
import CallCard from './CallCard';
import RecentCallModal from './RecentCallModal';

type CallCardData = {
  callId: number;
  toUserId: number;
  name: string;
  subject: string;
  price: number;
  duration: string;
  date: string;
  missed?: boolean;
};

export default function TranslatorCalls() {
  const [calls, setCalls] = useState<CallCardData[]>([]);
  const [selectedCall, setSelectedCall] = useState<CallCardData | null>(null);
  const [activeTab, setActiveTab] = useState<'all' | 'missed'>('all');

  useEffect(() => {
    loadCalls();
  }, []);

  const loadCalls = async () => {
  try {
    const res = await api.get('/profile/calls/history');

    const callsArray = res.data.content || res.data || [];

    const mapped = callsArray.map((call: any) => ({
      callId: call.id,
      toUserId: call.toUserId,
      name: call.clientName,
      subject: call.theme,
      price: call.price,
      duration: `${Math.floor(call.duration / 60)} min`,
      date: new Date(call.createdAt).toLocaleTimeString([], {
        hour: '2-digit',
        minute: '2-digit',
      }),
      missed: call.duration === 0,
    }));

    setCalls(mapped);
  } catch (e) {
    console.error(e);
  }
};

  const filteredCalls =
    activeTab === 'missed'
      ? calls.filter(c => c.missed)
      : calls;

  return (
    <>
      {/* HEADER */}
      <div className="translator-calls-header-container">
        <div className="inner-div">
          <div className="logo">morago</div>
        </div>
      </div>

      <div className="translator-calls-container">
        {/* ALL / MISSED */}
        <div className="translator-calls-button-container">
          <button
            className={`calls-type-button all-calls-type-button ${
              activeTab === 'all'
                ? 'calls-type-button-onfocus'
                : 'calls-type-button-no-focus'
            }`}
            onClick={() => setActiveTab('all')}
          >
            All
          </button>

          <button
            className={`calls-type-button missed-calls-type-button ${
              activeTab === 'missed'
                ? 'calls-type-button-onfocus'
                : 'calls-type-button-no-focus'
            }`}
            onClick={() => setActiveTab('missed')}
          >
            Missed
          </button>
        </div>

        <h3 className="recent-title">Recent</h3>

        {filteredCalls.map(call => (
          <CallCard
            key={call.callId}
            data={call}
            onClick={() => setSelectedCall(call)}
          />
        ))}
      </div>

      {selectedCall && (
        <RecentCallModal
          call={selectedCall}
          onClose={() => setSelectedCall(null)}
        />
      )}
    </>
  );
}
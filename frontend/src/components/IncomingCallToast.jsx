import React from 'react';
import { Phone, PhoneOff, Video } from 'lucide-react';

export default function IncomingCallToast({ incomingCall, onAccept, onDecline }) {
  if (!incomingCall) return null;
  const isVideo = incomingCall.media_type === 'video';

  return (
    <div className="fixed bottom-5 right-5 z-[60] w-[320px] max-w-[92vw] rounded-[16px] bg-[#140E0B] text-[#FBF5EC] border-2 border-[#22C55E] shadow-2xl p-4 space-y-3 animate-fade-in">
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-full bg-[#22C55E]/20 text-[#22C55E] flex items-center justify-center animate-pulse shrink-0">
          {isVideo ? <Video className="w-5 h-5" /> : <Phone className="w-5 h-5" />}
        </div>
        <div className="min-w-0">
          <span className="text-[10px] font-bold uppercase tracking-wider text-[#22C55E] block">
            Incoming Inbuilt {isVideo ? 'Video' : 'Audio'} Call
          </span>
          <div className="text-sm font-bold truncate">
            {incomingCall.caller_name || 'Participant'}
          </div>
          <div className="text-[11px] text-[#9E8B7C] truncate">
            {incomingCall.reference_no || `Lead #${incomingCall.lead_id}`}
            {incomingCall.place_name ? ` · ${incomingCall.place_name}` : ''}
          </div>
        </div>
      </div>

      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={() => onAccept(incomingCall)}
          className="flex-1 h-9 rounded-[9px] bg-[#22C55E] hover:bg-[#16A34A] text-white text-xs font-bold flex items-center justify-center gap-1.5"
        >
          {isVideo ? <Video className="w-3.5 h-3.5" /> : <Phone className="w-3.5 h-3.5" />}
          <span>Answer</span>
        </button>
        <button
          type="button"
          onClick={() => onDecline(incomingCall)}
          className="flex-1 h-9 rounded-[9px] bg-[#C9362B] hover:bg-[#A6281E] text-white text-xs font-bold flex items-center justify-center gap-1.5"
        >
          <PhoneOff className="w-3.5 h-3.5" />
          <span>Decline</span>
        </button>
      </div>
    </div>
  );
}

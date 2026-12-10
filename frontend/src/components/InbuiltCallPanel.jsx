import React, { useEffect, useRef, useState } from 'react';
import {
  Phone,
  PhoneOff,
  Video,
  VideoOff,
  Mic,
  MicOff,
  PhoneIncoming,
  User,
} from 'lucide-react';

export default function InbuiltCallPanel({
  callState,
  localStream,
  remoteStream,
  micMuted,
  camOff,
  onToggleMic,
  onToggleCam,
  onAccept,
  onReject,
  onCancel,
  onEnd,
}) {
  const localVideoRef = useRef(null);
  const remoteVideoRef = useRef(null);
  const remoteAudioRef = useRef(null);
  const [elapsedSec, setElapsedSec] = useState(0);

  useEffect(() => {
    if (localVideoRef.current && localStream) {
      localVideoRef.current.srcObject = localStream;
    }
  }, [localStream, callState?.status]);

  useEffect(() => {
    if (remoteVideoRef.current && remoteStream) {
      remoteVideoRef.current.srcObject = remoteStream;
    }
    if (remoteAudioRef.current && remoteStream) {
      remoteAudioRef.current.srcObject = remoteStream;
    }
  }, [remoteStream, callState?.status]);

  useEffect(() => {
    if (callState?.status !== 'connected') {
      setElapsedSec(0);
      return;
    }
    const start = Date.now();
    const timer = setInterval(() => {
      setElapsedSec(Math.floor((Date.now() - start) / 1000));
    }, 1000);
    return () => clearInterval(timer);
  }, [callState?.status, callState?.callId]);

  if (!callState) return null;

  const isVideo = callState.mediaType === 'video';
  const mins = String(Math.floor(elapsedSec / 60)).padStart(2, '0');
  const secs = String(elapsedSec % 60).padStart(2, '0');

  return (
    <div className="border-b border-[#E2D5C5] dark:border-[#3A2C23] bg-[#140E0B] text-[#FBF5EC] p-3 space-y-2.5 shrink-0">
      {/* Always mount hidden audio element so remote audio plays reliably */}
      <audio ref={remoteAudioRef} autoPlay playsInline className="hidden" />

      {/* INCOMING RINGING */}
      {callState.status === 'incoming' && (
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-full bg-[#22C55E]/20 text-[#22C55E] flex items-center justify-center animate-pulse">
              {isVideo ? <Video className="w-4 h-4" /> : <PhoneIncoming className="w-4 h-4" />}
            </div>
            <div>
              <span className="text-[10px] font-bold uppercase tracking-wider text-[#22C55E] block">
                Incoming Inbuilt {isVideo ? 'Video' : 'Audio'} Call
              </span>
              <span className="text-xs font-bold">
                {callState.callerName || 'Participant'} is calling...
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onAccept}
              className="px-3.5 py-1.5 rounded-[8px] bg-[#22C55E] hover:bg-[#16A34A] text-white text-xs font-bold flex items-center gap-1.5"
            >
              {isVideo ? <Video className="w-3.5 h-3.5" /> : <Phone className="w-3.5 h-3.5" />}
              <span>Accept</span>
            </button>
            <button
              type="button"
              onClick={onReject}
              className="px-3.5 py-1.5 rounded-[8px] bg-[#C9362B] hover:bg-[#A6281E] text-white text-xs font-bold flex items-center gap-1.5"
            >
              <PhoneOff className="w-3.5 h-3.5" />
              <span>Decline</span>
            </button>
          </div>
        </div>
      )}

      {/* OUTGOING RINGING */}
      {callState.status === 'calling' && (
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-full bg-[#D94204]/25 text-[#FA5A0F] flex items-center justify-center animate-pulse">
              {isVideo ? <Video className="w-4 h-4" /> : <Phone className="w-4 h-4" />}
            </div>
            <div>
              <span className="text-[10px] font-bold uppercase tracking-wider text-[#FA5A0F] block">
                Connecting WebRTC {isVideo ? 'Video' : 'Audio'} Call
              </span>
              <span className="text-xs font-semibold">Ringing via live WebSocket...</span>
            </div>
          </div>

          <button
            type="button"
            onClick={onCancel}
            className="px-3.5 py-1.5 rounded-[8px] bg-[#C9362B] hover:bg-[#A6281E] text-white text-xs font-bold flex items-center gap-1.5"
          >
            <PhoneOff className="w-3.5 h-3.5" />
            <span>Cancel</span>
          </button>
        </div>
      )}

      {/* ACTIVE CONNECTED CALL */}
      {callState.status === 'connected' && (
        <div className="space-y-2.5">
          {isVideo && (
            <div className="relative rounded-[12px] overflow-hidden bg-[#0A0705] border border-[#3A2C23] h-48 sm:h-56 flex items-center justify-center">
              {remoteStream && remoteStream.getVideoTracks().length > 0 ? (
                <video
                  ref={remoteVideoRef}
                  autoPlay
                  playsInline
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="flex flex-col items-center gap-1.5 text-[#9E8B7C] text-xs">
                  <div className="w-12 h-12 rounded-full bg-[#221914] flex items-center justify-center">
                    <User className="w-6 h-6 text-[#FA5A0F]" />
                  </div>
                  <span>Waiting for remote camera stream...</span>
                </div>
              )}

              {/* Local PiP self-view */}
              {localStream && localStream.getVideoTracks().length > 0 && !camOff && (
                <video
                  ref={localVideoRef}
                  autoPlay
                  muted
                  playsInline
                  className="absolute bottom-2.5 right-2.5 w-24 sm:w-28 h-20 rounded-[8px] object-cover border-2 border-[#FA5A0F] shadow-lg bg-black"
                />
              )}
            </div>
          )}

          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-xs">
              <span className="w-2.5 h-2.5 rounded-full bg-[#22C55E] animate-pulse" />
              <span className="font-bold">
                Inbuilt {isVideo ? 'Video' : 'Audio'} Call Connected
              </span>
              <span className="font-mono text-[#FA5A0F] font-bold">
                {mins}:{secs}
              </span>
            </div>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={onToggleMic}
                className={`p-2 rounded-[8px] border text-xs font-semibold flex items-center gap-1 ${
                  micMuted
                    ? 'bg-[#C9362B] border-[#C9362B] text-white'
                    : 'bg-[#221914] border-[#3A2C23] text-[#FBF5EC]'
                }`}
                title={micMuted ? 'Unmute Mic' : 'Mute Mic'}
              >
                {micMuted ? <MicOff className="w-3.5 h-3.5" /> : <Mic className="w-3.5 h-3.5" />}
              </button>

              {isVideo && (
                <button
                  type="button"
                  onClick={onToggleCam}
                  className={`p-2 rounded-[8px] border text-xs font-semibold flex items-center gap-1 ${
                    camOff
                      ? 'bg-[#C9362B] border-[#C9362B] text-white'
                      : 'bg-[#221914] border-[#3A2C23] text-[#FBF5EC]'
                  }`}
                  title={camOff ? 'Turn Camera On' : 'Turn Camera Off'}
                >
                  {camOff ? <VideoOff className="w-3.5 h-3.5" /> : <Video className="w-3.5 h-3.5" />}
                </button>
              )}

              <button
                type="button"
                onClick={onEnd}
                className="px-3 py-2 rounded-[8px] bg-[#C9362B] hover:bg-[#A6281E] text-white text-xs font-bold flex items-center gap-1.5"
              >
                <PhoneOff className="w-3.5 h-3.5" />
                <span>End Call</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

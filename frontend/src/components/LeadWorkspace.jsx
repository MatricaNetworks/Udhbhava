import React, { useEffect, useRef, useState } from 'react';
import {
  X,
  Send,
  Mic,
  PhoneForwarded,
  Video,
  Plus,
  CheckCircle2,
  Download,
  MapPin,
  Calendar,
  Clock,
  Users,
  ShieldCheck,
  Trash2,
  KeyRound,
  RefreshCw,
  Paperclip,
  Wifi,
  WifiOff,
  AlertCircle,
  Phone,
} from 'lucide-react';
import EventLocationMapPicker from './EventLocationMapPicker';
import InbuiltCallPanel from './InbuiltCallPanel';
import { startRingtone, stopRingtone } from '../utils/callAudio';
import { apiFetch, buildWsUrl, formatINR, getStoredToken, STAGE_LABELS } from '../utils/api';

const ICE_SERVERS = {
  iceServers: [
    { urls: 'stun:stun.l.google.com:19302' },
    { urls: 'stun:stun1.l.google.com:19302' },
  ],
};

const LIFECYCLE_STEPS = [
  { key: 'NEW_LEAD', label: 'Lead Brief' },
  { key: 'IN_NEGOTIATION', label: 'Negotiation' },
  { key: 'QUOTE_SENT', label: 'Quotation' },
  { key: 'FINAL_AGREED', label: 'Agreed' },
  { key: 'OTP_SENT', label: 'T&C + OTP' },
  { key: 'INVOICE_GENERATED', label: 'Final Invoice' },
];

export default function LeadWorkspace({
  leadId,
  mode = 'user', // 'user' | 'admin' | 'super_admin'
  currentUser,
  onClose,
  onLeadUpdated,
  initialIncomingCall = null,
}) {
  const isReadOnly = mode === 'super_admin';
  const isAdmin = mode === 'admin';
  const isUser = mode === 'user';

  const [loading, setLoading] = useState(true);
  const [lead, setLead] = useState(null);
  const [messages, setMessages] = useState([]);
  const [addons, setAddons] = useState([]);
  const [quotes, setQuotes] = useState([]);
  const [invoice, setInvoice] = useState(null);
  const [error, setError] = useState('');

  // Right panel tabs
  const [rightTab, setRightTab] = useState('quotes'); // 'quotes' | 'addons' | 'invoice'

  // Live WS states
  const [wsConnected, setWsConnected] = useState(false);
  const [peerOnline, setPeerOnline] = useState(false);
  const [typingInfo, setTypingInfo] = useState(null);
  const wsRef = useRef(null);
  const messagesEndRef = useRef(null);

  // Inbuilt WebRTC Audio / Video Call state
  const [callState, setCallState] = useState(null); // null | { status: 'calling'|'incoming'|'connected', callId, mediaType, callerName, callerRole }
  const callStateRef = useRef(null);
  callStateRef.current = callState;
  const [localStream, setLocalStream] = useState(null);
  const localStreamRef = useRef(null);
  const [remoteStream, setRemoteStream] = useState(null);
  const remoteStreamRef = useRef(null);
  const [micMuted, setMicMuted] = useState(false);
  const [camOff, setCamOff] = useState(false);
  const pcRef = useRef(null);
  const pendingIceRef = useRef([]);
  const autoAcceptedCallIdRef = useRef(null);
  const callAudioMixRef = useRef({ ctx: null, recorder: null, chunks: [], startedAt: 0 });

  const [callNotice, setCallNotice] = useState('');

  // Chat composer
  const [textInput, setTextInput] = useState('');
  const [sendingMsg, setSendingMsg] = useState(false);

  // Special chat action panels
  const [activeTool, setActiveTool] = useState(null); // null | 'callback'
  const [callbackTime, setCallbackTime] = useState('');
  const [callbackNote, setCallbackNote] = useState('');

  // Audio recording state
  const [isRecording, setIsRecording] = useState(false);
  const [recordSeconds, setRecordSeconds] = useState(0);
  const [uploadingAudio, setUploadingAudio] = useState(false);
  const mediaRecorderRef = useRef(null);
  const audioChunksRef = useRef([]);
  const recordTimerRef = useRef(null);
  const recordSecondsRef = useRef(0);
  const audioFileInputRef = useRef(null);

  // Add-on composer
  const [addonTitle, setAddonTitle] = useState('');
  const [addonPrice, setAddonPrice] = useState('');
  const [addonDesc, setAddonDesc] = useState('');
  const [submittingAddon, setSubmittingAddon] = useState(false);

  // Admin Quote Builder state
  const [quoteItems, setQuoteItems] = useState([
    { title: 'Venue & Spatial Production', category: 'Venue', quantity: 1, unit_price: 150000 },
    { title: 'Floral, Stage & Ambient Lighting', category: 'Decor', quantity: 1, unit_price: 75000 },
  ]);
  const [discountType, setDiscountType] = useState('flat');
  const [discountValue, setDiscountValue] = useState(0);
  const [adjustmentDirection, setAdjustmentDirection] = useState('increase'); // 'increase' | 'decrease'
  const [adjustmentAmount, setAdjustmentAmount] = useState(0);
  const [adjustmentReason, setAdjustmentReason] = useState('');
  const [taxPercent, setTaxPercent] = useState(18);
  const [quoteNotes, setQuoteNotes] = useState('');
  const [markAsFinal, setMarkAsFinal] = useState(false);
  const [sendingQuote, setSendingQuote] = useState(false);

  // User counter-offer state
  const [counterQuoteId, setCounterQuoteId] = useState(null);
  const [counterNote, setCounterNote] = useState('');
  const [counterTarget, setCounterTarget] = useState('');

  // Terms & OTP state
  const [termsChecked, setTermsChecked] = useState(false);
  const [otpInput, setOtpInput] = useState('');
  const [demoInvoiceOtp, setDemoInvoiceOtp] = useState('');
  const [otpBusy, setOtpBusy] = useState(false);

  const loadWorkspace = async () => {
    if (!leadId) return;
    setLoading(true);
    setError('');
    try {
      const wsRes = await apiFetch(`/api/leads/${leadId}`);
      if (!wsRes.ok) {
        const errData = await wsRes.json().catch(() => ({}));
        setError(errData.detail || 'Could not load lead workspace.');
        return;
      }
      const data = await wsRes.json();
      setLead(data.lead);
      setMessages(data.messages || []);
      setAddons(data.addons || []);
      setQuotes(data.quotes || []);
      setInvoice(data.invoice || null);

      // Pre-populate quote builder from latest quote or requested services
      if (data.quotes && data.quotes.length > 0) {
        const latest = data.quotes[data.quotes.length - 1];
        setQuoteItems(latest.items || []);
        setDiscountType(latest.discount_type || 'flat');
        setDiscountValue(latest.discount_value || 0);
        const adj = Number(latest.price_adjustment || 0);
        setAdjustmentDirection(adj < 0 ? 'decrease' : 'increase');
        setAdjustmentAmount(Math.abs(adj));
        setAdjustmentReason(latest.adjustment_reason || '');
        setTaxPercent(latest.tax_percent ?? 18);
      } else if (data.lead?.services_needed?.length > 0) {
        setQuoteItems(
          data.lead.services_needed.map((s) => ({
            title: s.replace(/-/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase()),
            category: 'Core Service',
            quantity: 1,
            unit_price: s === 'venue' ? 150000 : s === 'catering' ? (data.lead.guest_count || 100) * 850 : 45000,
          }))
        );
      }

      if (
        data.lead?.lifecycle_stage === 'FINAL_AGREED' ||
        data.lead?.lifecycle_stage === 'OTP_SENT' ||
        data.lead?.lifecycle_stage === 'INVOICE_GENERATED'
      ) {
        setRightTab('invoice');
      }
    } catch {
      setError('Failed to load workspace.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadWorkspace();
  }, [leadId]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages.length]);

  // ==================== WEBRTC INBUILT AUDIO & VIDEO CALLING ====================

  const stopCallAudioRecording = (uploadClip = false) => {
    const mix = callAudioMixRef.current;
    if (!mix.recorder) return;
    try {
      mix.recorder._shouldUpload = uploadClip;
      if (mix.recorder.state !== 'inactive') {
        mix.recorder.stop();
      }
    } catch {
      // Ignore stop error
    }
  };

  const tryStartCallAudioRecording = (locStream, remStream) => {
    try {
      if (callAudioMixRef.current.recorder) return;
      const AudioContextClass = window.AudioContext || window.webkitAudioContext;
      if (!AudioContextClass) return;
      const locAudio = locStream?.getAudioTracks() || [];
      const remAudio = remStream?.getAudioTracks() || [];
      if (locAudio.length === 0 && remAudio.length === 0) return;

      const ctx = new AudioContextClass();
      const dest = ctx.createMediaStreamDestination();
      if (locAudio.length > 0) {
        ctx.createMediaStreamSource(new MediaStream(locAudio)).connect(dest);
      }
      if (remAudio.length > 0) {
        ctx.createMediaStreamSource(new MediaStream(remAudio)).connect(dest);
      }

      const mimeType = MediaRecorder.isTypeSupported('audio/webm') ? 'audio/webm' : '';
      const recorder = mimeType
        ? new MediaRecorder(dest.stream, { mimeType })
        : new MediaRecorder(dest.stream);
      const chunks = [];
      const startedAt = Date.now();
      recorder.ondataavailable = (ev) => {
        if (ev.data && ev.data.size > 0) chunks.push(ev.data);
      };
      recorder.onstop = () => {
        const shouldUpload = recorder._shouldUpload;
        const durSec = Math.max(1, Math.round((Date.now() - startedAt) / 1000));
        if (shouldUpload && chunks.length > 0) {
          const blob = new Blob(chunks, { type: recorder.mimeType || 'audio/webm' });
          uploadAudioBlob(blob, durSec);
        }
        ctx.close().catch(() => {});
        callAudioMixRef.current = { ctx: null, recorder: null, chunks: [], startedAt: 0 };
      };
      recorder.start();
      callAudioMixRef.current = { ctx, recorder, chunks, startedAt };
    } catch {
      // Non-fatal if browser blocks AudioContext mixing
    }
  };

  const cleanupCall = (uploadCallRecording = false) => {
    stopRingtone();
    stopCallAudioRecording(uploadCallRecording);
    if (pcRef.current) {
      try {
        pcRef.current.onicecandidate = null;
        pcRef.current.ontrack = null;
        pcRef.current.close();
      } catch {
        // Ignore
      }
      pcRef.current = null;
    }
    if (localStreamRef.current) {
      localStreamRef.current.getTracks().forEach((t) => t.stop());
      localStreamRef.current = null;
    }
    pendingIceRef.current = [];
    setLocalStream(null);
    setRemoteStream(null);
    setMicMuted(false);
    setCamOff(false);
    setCallState(null);
  };

  const acquireMediaStream = async (mediaType) => {
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      return null;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: true,
        video: mediaType === 'video',
      });
      localStreamRef.current = stream;
      setLocalStream(stream);
      return stream;
    } catch {
      if (mediaType === 'video') {
        try {
          const audioOnly = await navigator.mediaDevices.getUserMedia({ audio: true, video: false });
          localStreamRef.current = audioOnly;
          setLocalStream(audioOnly);
          setCallNotice('Camera unavailable — continuing call with microphone audio.');
          return audioOnly;
        } catch {
          // Fall through to null
        }
      }
      setCallNotice('Microphone/Camera permission unavailable — call signaling remains active.');
      return null;
    }
  };

  const createPeerConnection = (callId, mediaType, stream) => {
    if (pcRef.current) {
      pcRef.current.close();
    }
    const pc = new RTCPeerConnection(ICE_SERVERS);
    const remStream = new MediaStream();
    remoteStreamRef.current = remStream;
    setRemoteStream(remStream);

    if (stream) {
      stream.getTracks().forEach((track) => pc.addTrack(track, stream));
    } else {
      // Ensure SDP still negotiates recvonly when local device has no mic/cam
      pc.addTransceiver('audio', { direction: 'recvonly' });
      if (mediaType === 'video') {
        pc.addTransceiver('video', { direction: 'recvonly' });
      }
    }

    pc.ontrack = (event) => {
      if (event.streams && event.streams[0]) {
        event.streams[0].getTracks().forEach((t) => {
          if (!remStream.getTracks().some((existing) => existing.id === t.id)) {
            remStream.addTrack(t);
          }
        });
      } else if (event.track) {
        remStream.addTrack(event.track);
      }
      setRemoteStream(new MediaStream(remStream.getTracks()));
      tryStartCallAudioRecording(localStreamRef.current, remStream);
    };

    pc.onicecandidate = (event) => {
      if (event.candidate && wsRef.current?.readyState === WebSocket.OPEN) {
        wsRef.current.send(
          JSON.stringify({
            type: 'rtc_ice_candidate',
            call_id: callId,
            candidate: event.candidate,
          })
        );
      }
    };

    pcRef.current = pc;
    return pc;
  };

  const flushPendingIce = async (pc) => {
    while (pendingIceRef.current.length > 0) {
      const cand = pendingIceRef.current.shift();
      try {
        await pc.addIceCandidate(new RTCIceCandidate(cand));
      } catch {
        // Ignore stale ICE
      }
    }
  };

  const sendCallSignal = (payload) => {
    if (wsRef.current?.readyState === WebSocket.OPEN) {
      wsRef.current.send(JSON.stringify(payload));
    } else {
      apiFetch(`/api/leads/${leadId}/calls/signal`, {
        method: 'POST',
        body: JSON.stringify(payload),
      }).catch(() => {});
    }
  };

  const startInbuiltCall = async (mediaType) => {
    if (isReadOnly || callStateRef.current) return;
    if (wsRef.current?.readyState !== WebSocket.OPEN) {
      setCallNotice('WebSocket is reconnecting — please retry in a moment.');
      return;
    }
    const callId = `call_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
    await acquireMediaStream(mediaType);
    setCallState({
      status: 'calling',
      callId,
      mediaType,
      callerName: currentUser?.name || (isAdmin ? 'Operations Desk' : 'Host'),
      callerRole: mode,
    });
    sendCallSignal({ type: 'call_invite', call_id: callId, media_type: mediaType });
  };

  const acceptIncomingCall = async (incomingOverride = null) => {
    const active = incomingOverride || callStateRef.current;
    if (!active || isReadOnly) return;
    stopRingtone();
    const stream = await acquireMediaStream(active.mediaType || active.media_type || 'audio');
    const mediaType = active.mediaType || active.media_type || 'audio';
    const callId = active.callId || active.call_id;
    createPeerConnection(callId, mediaType, stream);
    setCallState({
      status: 'connected',
      callId,
      mediaType,
      callerName: active.callerName || active.caller_name,
      callerRole: active.callerRole || active.caller_role,
    });
    sendCallSignal({ type: 'call_accept', call_id: callId, media_type: mediaType });
  };

  const rejectIncomingCall = () => {
    const active = callStateRef.current;
    if (!active) return;
    sendCallSignal({ type: 'call_reject', call_id: active.callId, media_type: active.mediaType });
    cleanupCall(false);
  };

  const cancelOutgoingCall = () => {
    const active = callStateRef.current;
    if (!active) return;
    sendCallSignal({ type: 'call_cancel', call_id: active.callId, media_type: active.mediaType });
    cleanupCall(false);
  };

  const endActiveCall = () => {
    const active = callStateRef.current;
    if (!active) return;
    sendCallSignal({ type: 'call_end', call_id: active.callId, media_type: active.mediaType });
    cleanupCall(true);
  };

  const toggleMic = () => {
    if (!localStreamRef.current) return;
    const next = !micMuted;
    localStreamRef.current.getAudioTracks().forEach((t) => {
      t.enabled = !next;
    });
    setMicMuted(next);
  };

  const toggleCam = () => {
    if (!localStreamRef.current) return;
    const next = !camOff;
    localStreamRef.current.getVideoTracks().forEach((t) => {
      t.enabled = !next;
    });
    setCamOff(next);
  };

  // Live WebSocket connection (with auto-reconnect + call signaling)
  useEffect(() => {
    if (!leadId) return;
    let unmounted = false;
    let reconnectTimer = null;

    const connectWs = () => {
      if (unmounted) return;
      const ws = new WebSocket(buildWsUrl(`/ws/leads/${leadId}`));
      wsRef.current = ws;

      ws.onopen = () => {
        if (unmounted) return;
        setWsConnected(true);
        if (
          initialIncomingCall &&
          initialIncomingCall.autoAccept &&
          autoAcceptedCallIdRef.current !== initialIncomingCall.call_id
        ) {
          autoAcceptedCallIdRef.current = initialIncomingCall.call_id;
          acceptIncomingCall({
            callId: initialIncomingCall.call_id,
            mediaType: initialIncomingCall.media_type,
            callerName: initialIncomingCall.caller_name,
            callerRole: initialIncomingCall.caller_role,
          });
        }
      };

      ws.onclose = () => {
        if (unmounted) return;
        setWsConnected(false);
        setPeerOnline(false);
        reconnectTimer = setTimeout(connectWs, 2000);
      };

      ws.onerror = () => {
        if (!unmounted) setWsConnected(false);
      };

      ws.onmessage = async (event) => {
        try {
          const pkt = JSON.parse(event.data);
          const { type, data } = pkt;

          if (type === 'presence') {
            const roles = data?.online_roles || [];
            const otherRole = isAdmin ? 'user' : 'admin';
            setPeerOnline(roles.includes(otherRole));
            return;
          }

          if (type === 'typing') {
            setTypingInfo(data?.is_typing ? `${data.sender_name} is typing...` : null);
            return;
          }

          // Call signaling packets (ignored for silent super_admin monitor)
          if (!isReadOnly) {
            if (type === 'call_invite' && data?.caller_role !== mode) {
              if (!callStateRef.current) {
                setCallState({
                  status: 'incoming',
                  callId: data.call_id,
                  mediaType: data.media_type || 'audio',
                  callerName: data.caller_name,
                  callerRole: data.caller_role,
                });
                startRingtone();
              }
              return;
            }

            if (type === 'call_accept') {
              const cur = callStateRef.current;
              if (cur && cur.callId === data?.call_id && cur.status === 'calling') {
                setCallState({ ...cur, status: 'connected' });
                const pc = createPeerConnection(cur.callId, cur.mediaType, localStreamRef.current);
                const offer = await pc.createOffer();
                await pc.setLocalDescription(offer);
                sendCallSignal({
                  type: 'rtc_offer',
                  call_id: cur.callId,
                  media_type: cur.mediaType,
                  sdp: offer,
                });
              }
              return;
            }

            if (type === 'rtc_offer' && data?.sdp) {
              const cur = callStateRef.current;
              const callId = data.call_id || cur?.callId;
              const mediaType = data.media_type || cur?.mediaType || 'audio';
              const pc = pcRef.current || createPeerConnection(callId, mediaType, localStreamRef.current);
              await pc.setRemoteDescription(new RTCSessionDescription(data.sdp));
              await flushPendingIce(pc);
              const answer = await pc.createAnswer();
              await pc.setLocalDescription(answer);
              sendCallSignal({
                type: 'rtc_answer',
                call_id: callId,
                media_type: mediaType,
                sdp: answer,
              });
              return;
            }

            if (type === 'rtc_answer' && data?.sdp && pcRef.current) {
              await pcRef.current.setRemoteDescription(new RTCSessionDescription(data.sdp));
              await flushPendingIce(pcRef.current);
              return;
            }

            if (type === 'rtc_ice_candidate' && data?.candidate) {
              if (pcRef.current && pcRef.current.remoteDescription) {
                try {
                  await pcRef.current.addIceCandidate(new RTCIceCandidate(data.candidate));
                } catch {
                  // Ignore invalid candidate
                }
              } else {
                pendingIceRef.current.push(data.candidate);
              }
              return;
            }

            if (type === 'call_reject' || type === 'call_cancel' || type === 'call_end') {
              const cur = callStateRef.current;
              if (cur && cur.callId === data?.call_id) {
                if (type === 'call_reject') {
                  setCallNotice('Call was declined.');
                } else if (type === 'call_end' && cur.status === 'connected') {
                  setCallNotice('Call ended.');
                }
                cleanupCall(type === 'call_end' && cur.status === 'connected');
              }
              return;
            }
          }

          if (data?.message) {
            setMessages((prev) => {
              if (prev.some((m) => m.id === data.message.id)) return prev;
              return [...prev, data.message];
            });
          }
          if (type === 'message_updated' && data?.message) {
            setMessages((prev) => prev.map((m) => (m.id === data.message.id ? data.message : m)));
          }
          if (data?.addon) {
            setAddons((prev) => {
              const exists = prev.some((a) => a.id === data.addon.id);
              return exists
                ? prev.map((a) => (a.id === data.addon.id ? data.addon : a))
                : [...prev, data.addon];
            });
          }
          if (data?.quote) {
            setQuotes((prev) => {
              const exists = prev.some((q) => q.id === data.quote.id);
              return exists
                ? prev.map((q) => (q.id === data.quote.id ? data.quote : q))
                : [...prev, data.quote];
            });
          }
          if (data?.invoice) {
            setInvoice(data.invoice);
            setRightTab('invoice');
          }
          if (data?.lead) {
            setLead(data.lead);
            if (
              data.lead.lifecycle_stage === 'FINAL_AGREED' ||
              data.lead.lifecycle_stage === 'OTP_SENT' ||
              data.lead.lifecycle_stage === 'INVOICE_GENERATED'
            ) {
              setRightTab('invoice');
            }
            if (onLeadUpdated) onLeadUpdated(data.lead);
          }
        } catch {
          // Ignore malformed packets
        }
      };
    };

    connectWs();

    return () => {
      unmounted = true;
      if (reconnectTimer) clearTimeout(reconnectTimer);
      if (callStateRef.current) {
        const cur = callStateRef.current;
        const endSig = cur.status === 'calling' ? 'call_cancel' : 'call_end';
        apiFetch(`/api/leads/${leadId}/calls/signal`, {
          method: 'POST',
          body: JSON.stringify({ type: endSig, call_id: cur.callId, media_type: cur.mediaType }),
        }).catch(() => {});
        cleanupCall(false);
      }
      if (wsRef.current) {
        wsRef.current.close();
        wsRef.current = null;
      }
    };
  }, [leadId]);

  const sendTyping = (flag) => {
    if (isReadOnly || !wsRef.current || wsRef.current.readyState !== WebSocket.OPEN) return;
    wsRef.current.send(JSON.stringify({ type: 'typing', is_typing: flag }));
  };

  const handleSendText = async (e) => {
    e?.preventDefault();
    if (isReadOnly || !textInput.trim()) return;
    const text = textInput.trim();
    sendTyping(false);

    // Send directly over live WebSocket when connected; fallback to REST if offline
    if (wsRef.current?.readyState === WebSocket.OPEN) {
      wsRef.current.send(
        JSON.stringify({
          type: 'chat_message',
          content: text,
          client_msg_id: `c_${Date.now()}`,
        })
      );
      setTextInput('');
      return;
    }

    setSendingMsg(true);
    try {
      const res = await apiFetch(`/api/leads/${leadId}/messages`, {
        method: 'POST',
        body: JSON.stringify({ message_type: 'text', content: text }),
      });
      if (res.ok) {
        const data = await res.json();
        setTextInput('');
        if (data.message) {
          setMessages((prev) => (prev.some((m) => m.id === data.message.id) ? prev : [...prev, data.message]));
        }
        if (data.lead) setLead(data.lead);
      }
    } finally {
      setSendingMsg(false);
    }
  };

  const handleRequestCallback = async (e) => {
    e.preventDefault();
    if (isReadOnly) return;
    setSendingMsg(true);
    try {
      const res = await apiFetch(`/api/leads/${leadId}/messages`, {
        method: 'POST',
        body: JSON.stringify({
          message_type: 'callback_request',
          content: callbackNote.trim() || 'Requested a callback from the Udhbhava Production Desk',
          metadata: {
            preferred_time: callbackTime.trim() || 'As soon as available',
            callback_status: 'requested',
          },
        }),
      });
      if (res.ok) {
        const data = await res.json();
        setActiveTool(null);
        setCallbackTime('');
        setCallbackNote('');
        if (data.message) {
          setMessages((prev) => (prev.some((m) => m.id === data.message.id) ? prev : [...prev, data.message]));
        }
      }
    } finally {
      setSendingMsg(false);
    }
  };

  const handleUpdateCallbackStatus = async (msgId, newStatus) => {
    if (!isAdmin) return;
    const res = await apiFetch(`/api/leads/${leadId}/messages/${msgId}`, {
      method: 'PATCH',
      body: JSON.stringify({ callback_status: newStatus }),
    });
    if (res.ok) {
      const data = await res.json();
      setMessages((prev) => prev.map((m) => (m.id === msgId ? data.message : m)));
    }
  };

  // Voice Recording via MediaRecorder + Base64 upload
  const uploadAudioBlob = async (blob, durationSec) => {
    setUploadingAudio(true);
    try {
      const base64 = await new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onloadend = () => resolve(reader.result);
        reader.onerror = reject;
        reader.readAsDataURL(blob);
      });
      const res = await apiFetch(`/api/leads/${leadId}/recordings`, {
        method: 'POST',
        body: JSON.stringify({
          audio_base64: base64,
          mime_type: blob.type || 'audio/webm',
          duration: durationSec,
          caption: `Voice Recording (${Math.max(1, Math.round(durationSec))}s)`,
        }),
      });
      if (res.ok) {
        const data = await res.json();
        if (data.message) {
          setMessages((prev) => (prev.some((m) => m.id === data.message.id) ? prev : [...prev, data.message]));
        }
      } else {
        const err = await res.json().catch(() => ({}));
        setCallNotice(err.detail || 'Could not upload audio recording.');
      }
    } finally {
      setUploadingAudio(false);
    }
  };

  const startRecording = async () => {
    if (isReadOnly || isRecording) return;
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      setCallNotice('Microphone recording unavailable in this browser. Use the audio clip upload icon next to Mic.');
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mimeType = MediaRecorder.isTypeSupported('audio/webm')
        ? 'audio/webm'
        : MediaRecorder.isTypeSupported('audio/ogg')
        ? 'audio/ogg'
        : '';
      const recorder = mimeType ? new MediaRecorder(stream, { mimeType }) : new MediaRecorder(stream);
      audioChunksRef.current = [];
      recordSecondsRef.current = 0;
      setRecordSeconds(0);

      recorder.ondataavailable = (ev) => {
        if (ev.data && ev.data.size > 0) {
          audioChunksRef.current.push(ev.data);
        }
      };

      recorder.onstop = () => {
        stream.getTracks().forEach((t) => t.stop());
        clearInterval(recordTimerRef.current);
        const finalDuration = recordSecondsRef.current;
        if (audioChunksRef.current.length > 0 && !recorder._cancelled) {
          const blob = new Blob(audioChunksRef.current, { type: recorder.mimeType || 'audio/webm' });
          uploadAudioBlob(blob, finalDuration);
        }
        setIsRecording(false);
        setRecordSeconds(0);
      };

      mediaRecorderRef.current = recorder;
      recorder.start();
      setIsRecording(true);
      recordTimerRef.current = setInterval(() => {
        recordSecondsRef.current += 1;
        setRecordSeconds(recordSecondsRef.current);
      }, 1000);
    } catch {
      setCallNotice('Microphone permission denied. You can upload a pre-recorded audio clip using the clip button.');
    }
  };

  const stopAndSendRecording = () => {
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      mediaRecorderRef.current._cancelled = false;
      mediaRecorderRef.current.stop();
    }
  };

  const cancelRecording = () => {
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      mediaRecorderRef.current._cancelled = true;
      mediaRecorderRef.current.stop();
    }
  };

  const handleAudioFileSelected = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    uploadAudioBlob(file, 5);
    e.target.value = '';
  };

  // Add-on actions
  const handleProposeAddon = async (e) => {
    e.preventDefault();
    if (isReadOnly || !addonTitle.trim()) return;
    setSubmittingAddon(true);
    try {
      const res = await apiFetch(`/api/leads/${leadId}/addons`, {
        method: 'POST',
        body: JSON.stringify({
          title: addonTitle.trim(),
          description: addonDesc.trim(),
          proposed_price: Number(addonPrice || 0),
        }),
      });
      if (res.ok) {
        const data = await res.json();
        setAddonTitle('');
        setAddonPrice('');
        setAddonDesc('');
        if (data.addon) {
          setAddons((prev) => (prev.some((a) => a.id === data.addon.id) ? prev : [...prev, data.addon]));
        }
      }
    } finally {
      setSubmittingAddon(false);
    }
  };

  const handleAddonAction = async (addonId, action, adjustedPrice = null) => {
    if (isReadOnly) return;
    const res = await apiFetch(`/api/leads/${leadId}/addons/${addonId}`, {
      method: 'PATCH',
      body: JSON.stringify({ action, adjusted_price: adjustedPrice }),
    });
    if (res.ok) {
      const data = await res.json();
      setAddons((prev) => prev.map((a) => (a.id === addonId ? data.addon : a)));
    }
  };

  // Admin Quote Builder computations
  const builderSubtotal = quoteItems.reduce(
    (sum, item) => sum + Math.max(1, Number(item.quantity || 1)) * Math.max(0, Number(item.unit_price || 0)),
    0
  );
  const builderDiscountAmount =
    discountType === 'percent'
      ? Math.round((builderSubtotal * Math.min(100, Math.max(0, Number(discountValue || 0)))) / 100)
      : Math.min(builderSubtotal, Math.max(0, Math.round(Number(discountValue || 0))));
  const builderSignedAdjustment =
    adjustmentDirection === 'decrease'
      ? -Math.abs(Math.round(Number(adjustmentAmount || 0)))
      : Math.abs(Math.round(Number(adjustmentAmount || 0)));
  const builderTaxable = Math.max(0, builderSubtotal - builderDiscountAmount + builderSignedAdjustment);
  const builderTaxAmount = Math.round((builderTaxable * Math.max(0, Number(taxPercent || 0))) / 100);
  const builderGrandTotal = builderTaxable + builderTaxAmount;

  const importApprovedAddonsToQuote = () => {
    const approved = addons.filter((a) => a.status === 'approved');
    if (approved.length === 0) return;
    setQuoteItems((prev) => {
      const existingTitles = new Set(prev.map((i) => i.title.toLowerCase()));
      const extra = approved
        .filter((a) => !existingTitles.has(a.title.toLowerCase()))
        .map((a) => ({
          title: a.title,
          category: 'Add-on',
          quantity: 1,
          unit_price: Number(a.proposed_price || 0),
        }));
      return [...prev, ...extra];
    });
  };

  const handleSendQuoteRevision = async (e) => {
    e.preventDefault();
    if (!isAdmin || quoteItems.length === 0) return;
    setSendingQuote(true);
    try {
      const res = await apiFetch(`/api/leads/${leadId}/quotes`, {
        method: 'POST',
        body: JSON.stringify({
          items: quoteItems.map((i) => ({
            title: i.title,
            category: i.category || 'Production',
            quantity: Number(i.quantity || 1),
            unit_price: Number(i.unit_price || 0),
          })),
          discount_type: discountType,
          discount_value: Number(discountValue || 0),
          price_adjustment: builderSignedAdjustment,
          adjustment_reason: adjustmentReason.trim(),
          tax_percent: Number(taxPercent || 18),
          notes: quoteNotes.trim(),
          is_final: markAsFinal,
        }),
      });
      if (res.ok) {
        const data = await res.json();
        setQuoteNotes('');
        setMarkAsFinal(false);
        if (data.quote) {
          setQuotes((prev) => (prev.some((q) => q.id === data.quote.id) ? prev : [...prev, data.quote]));
        }
        if (data.lead) setLead(data.lead);
      }
    } finally {
      setSendingQuote(false);
    }
  };

  const handleProposeFinalExistingQuote = async (quoteId) => {
    if (!isAdmin) return;
    const res = await apiFetch(`/api/leads/${leadId}/quotes/${quoteId}/propose-final`, {
      method: 'POST',
    });
    if (res.ok) {
      const data = await res.json();
      setQuotes((prev) =>
        prev.map((q) => (q.id === quoteId ? data.quote : { ...q, is_final: false }))
      );
      if (data.lead) setLead(data.lead);
    }
  };

  const handleCounterQuote = async (e) => {
    e.preventDefault();
    if (!isUser || !counterQuoteId || !counterNote.trim()) return;
    const res = await apiFetch(`/api/leads/${leadId}/quotes/${counterQuoteId}/counter`, {
      method: 'POST',
      body: JSON.stringify({
        note: counterNote.trim(),
        target_budget: counterTarget ? Number(counterTarget) : null,
      }),
    });
    if (res.ok) {
      const data = await res.json();
      setQuotes((prev) => prev.map((q) => (q.id === counterQuoteId ? data.quote : q)));
      if (data.lead) setLead(data.lead);
      setCounterQuoteId(null);
      setCounterNote('');
      setCounterTarget('');
    }
  };

  const handleUserAgreeFinalQuote = async (quoteId) => {
    if (!isUser) return;
    const res = await apiFetch(`/api/leads/${leadId}/quotes/${quoteId}/agree`, {
      method: 'POST',
    });
    if (res.ok) {
      const data = await res.json();
      setQuotes((prev) => prev.map((q) => (q.id === quoteId ? data.quote : q)));
      if (data.lead) setLead(data.lead);
      setRightTab('invoice');
    }
  };

  const handleAcceptTermsAndSendOtp = async () => {
    if (!isUser || !termsChecked) return;
    setOtpBusy(true);
    try {
      const res = await apiFetch(`/api/leads/${leadId}/accept-terms`, {
        method: 'POST',
      });
      const data = await res.json();
      if (res.ok && data.success) {
        if (data.otp_demo) setDemoInvoiceOtp(data.otp_demo);
        if (data.lead) setLead(data.lead);
      } else {
        setCallNotice(data.detail || 'Could not generate OTP.');
      }
    } finally {
      setOtpBusy(false);
    }
  };

  const handleResendInvoiceOtp = async () => {
    if (!isUser) return;
    setOtpBusy(true);
    try {
      const res = await apiFetch(`/api/leads/${leadId}/resend-invoice-otp`, {
        method: 'POST',
      });
      const data = await res.json();
      if (res.ok && data.otp_demo) {
        setDemoInvoiceOtp(data.otp_demo);
      }
    } finally {
      setOtpBusy(false);
    }
  };

  const handleVerifyInvoiceOtp = async (e) => {
    e.preventDefault();
    if (!isUser || !otpInput.trim()) return;
    setOtpBusy(true);
    try {
      const res = await apiFetch(`/api/leads/${leadId}/verify-invoice-otp`, {
        method: 'POST',
        body: JSON.stringify({ otp: otpInput.trim() }),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setInvoice(data.invoice);
        if (data.lead) setLead(data.lead);
        setRightTab('invoice');
      } else {
        setCallNotice(data.detail || 'Invalid OTP code.');
      }
    } finally {
      setOtpBusy(false);
    }
  };

  const getStepIndex = (stage) => {
    if (stage === 'TERMS_ACCEPTED') return 4;
    const idx = LIFECYCLE_STEPS.findIndex((s) => s.key === stage);
    return idx >= 0 ? idx : 0;
  };

  const latestQuote = quotes.length > 0 ? quotes[quotes.length - 1] : null;
  const finalQuote =
    quotes.find((q) => q.id === lead?.final_quote_id) ||
    quotes.find((q) => q.is_final) ||
    latestQuote;

  const pdfDownloadUrl = invoice
    ? `/api/invoices/${encodeURIComponent(invoice.invoice_number)}/pdf?token=${encodeURIComponent(getStoredToken())}`
    : '';

  if (loading) {
    return (
      <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
        <div className="bg-white dark:bg-[#18110D] rounded-[20px] p-8 flex items-center gap-3 text-sm font-semibold">
          <RefreshCw className="w-5 h-5 animate-spin text-[#D94204]" />
          <span>Loading Live Lead Workspace...</span>
        </div>
      </div>
    );
  }

  if (error || !lead) {
    return (
      <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
        <div className="bg-white dark:bg-[#18110D] rounded-[20px] p-6 max-w-md w-full space-y-4 text-center">
          <AlertCircle className="w-8 h-8 text-[#C9362B] mx-auto" />
          <p className="text-sm font-semibold">{error || 'Lead unavailable'}</p>
          <button
            onClick={onClose}
            className="px-5 py-2 rounded-[8px] bg-[#D94204] text-white text-xs font-semibold"
          >
            Close
          </button>
        </div>
      </div>
    );
  }

  const currentStepIdx = getStepIndex(lead.lifecycle_stage);

  return (
    <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-2 sm:p-4">
      <div className="w-full max-w-[1440px] h-[94vh] bg-[#FAF5EE] dark:bg-[#110C09] text-[#1C1410] dark:text-[#FBF5EC] rounded-[20px] border border-[#E2D5C5] dark:border-[#3A2C23] shadow-2xl flex flex-col overflow-hidden">
        {/* TOP HEADER & LIFECYCLE STEPPER */}
        <div className="px-4 sm:px-6 py-3.5 bg-[#FFFDF9] dark:bg-[#18110D] border-b border-[#E2D5C5] dark:border-[#3A2C23] flex flex-wrap items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <span className="text-xs font-mono font-bold px-2.5 py-1 rounded-[7px] bg-[#D94204]/10 text-[#D94204] dark:text-[#FA5A0F] border border-[#D94204]/25">
              {lead.reference_no}
            </span>
            <div className="min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <h2 className="text-base sm:text-lg font-bold font-display capitalize truncate">
                  {lead.event_type.replace('-', ' ')} · {lead.place_name || lead.location}
                </h2>
                <span className="text-[10.5px] font-bold px-2 py-0.5 rounded-full bg-[#C78A2B]/15 text-[#C78A2B]">
                  {STAGE_LABELS[lead.lifecycle_stage] || lead.status}
                </span>
                <span className="text-[10.5px] font-semibold px-2 py-0.5 rounded-full bg-[#F3EBE0] dark:bg-[#221914] border border-[#E2D5C5] dark:border-[#3A2C23]">
                  Negotiations: {lead.negotiation_rounds || 0}
                </span>
                {isReadOnly && (
                  <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-[#7C3AED]/15 text-[#7C3AED] border border-[#7C3AED]/30">
                    MONITOR-ONLY VIEW
                  </span>
                )}
              </div>
              <p className="text-[11px] text-[#877568] truncate">
                Host: {lead.contact_name} · {lead.contact_email} · {lead.contact_phone}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <span
              className={`text-[10.5px] font-semibold px-2.5 py-1 rounded-full flex items-center gap-1 border ${
                wsConnected
                  ? 'bg-[#22C55E]/10 text-[#22C55E] border-[#22C55E]/25'
                  : 'bg-[#F3EBE0] dark:bg-[#221914] text-[#877568] border-[#E2D5C5] dark:border-[#3A2C23]'
              }`}
            >
              {wsConnected ? <Wifi className="w-3 h-3" /> : <WifiOff className="w-3 h-3" />}
              <span>{wsConnected ? 'Live Sync' : 'Reconnecting'}</span>
            </span>

            <button
              onClick={onClose}
              className="p-2 rounded-full text-[#877568] hover:text-[#1C1410] dark:hover:text-white hover:bg-[#EDE3D5] dark:hover:bg-[#2C211B]"
              aria-label="Close workspace"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Lifecycle Progress Bar */}
        <div className="px-4 sm:px-6 py-2 bg-[#F3EBE0] dark:bg-[#140F0C] border-b border-[#E2D5C5] dark:border-[#3A2C23] flex items-center gap-2 overflow-x-auto shrink-0">
          {LIFECYCLE_STEPS.map((st, idx) => {
            const done = idx < currentStepIdx || lead.lifecycle_stage === 'INVOICE_GENERATED';
            const active = idx === currentStepIdx && lead.lifecycle_stage !== 'INVOICE_GENERATED';
            return (
              <div key={st.key} className="flex items-center gap-2 shrink-0">
                <div
                  className={`flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold ${
                    done
                      ? 'bg-[#22C55E]/15 text-[#22C55E]'
                      : active
                      ? 'bg-[#D94204] text-white'
                      : 'bg-white dark:bg-[#221914] text-[#877568] border border-[#E2D5C5] dark:border-[#3A2C23]'
                  }`}
                >
                  <span>{idx + 1}.</span>
                  <span>{st.label}</span>
                </div>
                {idx < LIFECYCLE_STEPS.length - 1 && (
                  <span className="w-4 h-[1px] bg-[#D2C2B0] dark:bg-[#3A2C23]" />
                )}
              </div>
            );
          })}
        </div>

        {/* Call / System Notice Banner */}
        {callNotice && (
          <div className="px-4 py-2 bg-[#D94204]/10 border-b border-[#D94204]/25 text-xs font-medium text-[#D94204] dark:text-[#FA5A0F] flex items-center justify-between shrink-0">
            <span>{callNotice}</span>
            <button onClick={() => setCallNotice('')} className="ml-4 font-bold">
              ✕
            </button>
          </div>
        )}

        {/* MAIN 3-COLUMN WORKSPACE */}
        <div className="flex-1 grid grid-cols-1 lg:grid-cols-12 min-h-0 overflow-y-auto lg:overflow-hidden">
          {/* COLUMN 1: EXACT EVENT BRIEF & OPENSTREETMAP */}
          <div className="lg:col-span-3 border-b lg:border-b-0 lg:border-r border-[#E2D5C5] dark:border-[#3A2C23] bg-[#FFFDF9] dark:bg-[#18110D] p-4 overflow-y-auto space-y-4">
            <h3 className="text-xs font-bold uppercase tracking-wider text-[#D94204] dark:text-[#FA5A0F]">
              Disclosed Event Details
            </h3>

            <div className="grid grid-cols-2 gap-2 text-xs">
              <div className="p-2.5 rounded-[10px] bg-[#F3EBE0] dark:bg-[#221914] border border-[#E2D5C5] dark:border-[#3A2C23]">
                <span className="text-[10px] uppercase text-[#877568] flex items-center gap-1">
                  <Calendar className="w-3 h-3 text-[#D94204]" /> Date
                </span>
                <span className="font-bold block mt-0.5">{lead.event_date || 'N/A'}</span>
              </div>
              <div className="p-2.5 rounded-[10px] bg-[#F3EBE0] dark:bg-[#221914] border border-[#E2D5C5] dark:border-[#3A2C23]">
                <span className="text-[10px] uppercase text-[#877568] flex items-center gap-1">
                  <Clock className="w-3 h-3 text-[#D94204]" /> Time
                </span>
                <span className="font-bold block mt-0.5">{lead.event_time || 'TBD'}</span>
              </div>
              <div className="p-2.5 rounded-[10px] bg-[#F3EBE0] dark:bg-[#221914] border border-[#E2D5C5] dark:border-[#3A2C23]">
                <span className="text-[10px] uppercase text-[#877568] flex items-center gap-1">
                  <Users className="w-3 h-3 text-[#D94204]" /> Members
                </span>
                <span className="font-bold block mt-0.5">{lead.guest_count} Guests</span>
              </div>
              <div className="p-2.5 rounded-[10px] bg-[#F3EBE0] dark:bg-[#221914] border border-[#E2D5C5] dark:border-[#3A2C23]">
                <span className="text-[10px] uppercase text-[#877568] flex items-center gap-1">
                  <MapPin className="w-3 h-3 text-[#D94204]" /> Place
                </span>
                <span className="font-bold block mt-0.5 truncate" title={lead.place_name || lead.location}>
                  {lead.place_name || lead.location}
                </span>
              </div>
            </div>

            {lead.latitude != null && lead.longitude != null && (
              <EventLocationMapPicker
                readOnly
                latitude={lead.latitude}
                longitude={lead.longitude}
                mapAddress={lead.map_address || lead.location}
                placeName={lead.place_name || lead.location}
                heightClass="h-44"
              />
            )}

            <div className="space-y-1.5 text-xs">
              <span className="text-[10px] font-bold uppercase tracking-wider text-[#877568] block">
                Requested Services
              </span>
              <div className="flex flex-wrap gap-1.5">
                {(lead.services_needed || []).map((svc) => (
                  <span
                    key={svc}
                    className="px-2 py-0.5 rounded bg-[#F3EBE0] dark:bg-[#221914] border border-[#E2D5C5] dark:border-[#3A2C23] text-[11px] capitalize"
                  >
                    {svc.replace('-', ' ')}
                  </span>
                ))}
              </div>
            </div>

            {lead.special_notes && (
              <div className="p-3 rounded-[10px] bg-[#F3EBE0] dark:bg-[#221914] border border-[#E2D5C5] dark:border-[#3A2C23] text-xs">
                <span className="text-[10px] font-bold uppercase text-[#877568] block mb-1">Host Brief Notes</span>
                <p className="text-[#57483E] dark:text-[#D4C4B4] leading-relaxed">{lead.special_notes}</p>
              </div>
            )}
          </div>

          {/* COLUMN 2: LIVE WEBSOCKET MESSAGING CHANNEL + INBUILT AUDIO/VIDEO CALLS + RECORDINGS */}
          <div className="lg:col-span-5 border-b lg:border-b-0 lg:border-r border-[#E2D5C5] dark:border-[#3A2C23] flex flex-col min-h-[460px] lg:min-h-0">
            <div className="px-4 py-3 bg-[#FFFDF9] dark:bg-[#18110D] border-b border-[#E2D5C5] dark:border-[#3A2C23] flex items-center justify-between gap-2">
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold text-[#1C1410] dark:text-[#FBF5EC]">
                    Live Negotiation &amp; Call Channel
                  </span>
                  {!isReadOnly && peerOnline && (
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#22C55E]/15 text-[#22C55E]">
                      {isAdmin ? 'Host Online' : 'Desk Online'}
                    </span>
                  )}
                </div>
                {typingInfo && (
                  <span className="block text-[10.5px] text-[#D94204] dark:text-[#FA5A0F] animate-pulse">
                    {typingInfo}
                  </span>
                )}
              </div>
              <span className="text-[10.5px] text-[#877568]">
                {messages.length} events logged
              </span>
            </div>

            {!isReadOnly && (
              <InbuiltCallPanel
                callState={callState}
                localStream={localStream}
                remoteStream={remoteStream}
                micMuted={micMuted}
                camOff={camOff}
                onToggleMic={toggleMic}
                onToggleCam={toggleCam}
                onAccept={() => acceptIncomingCall()}
                onReject={rejectIncomingCall}
                onCancel={cancelOutgoingCall}
                onEnd={endActiveCall}
              />
            )}

            {/* Messages Stream */}
            <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-[#FAF5EE] dark:bg-[#110C09]">
              {messages.map((msg) => {
                const isSystem = msg.sender_role === 'system';
                const isMine =
                  (isUser && msg.sender_role === 'user') || (isAdmin && msg.sender_role === 'admin');

                if (isSystem) {
                  return (
                    <div key={msg.id} className="flex justify-center">
                      <div className="max-w-[90%] px-3.5 py-2 rounded-[10px] bg-[#F3EBE0] dark:bg-[#221914] border border-[#E2D5C5] dark:border-[#3A2C23] text-[11px] text-center text-[#57483E] dark:text-[#D4C4B4]">
                        <span className="font-semibold text-[#D94204] dark:text-[#FA5A0F] mr-1.5">
                          [{msg.sender_name}]
                        </span>
                        {msg.content}
                      </div>
                    </div>
                  );
                }

                return (
                  <div key={msg.id} className={`flex ${isMine ? 'justify-end' : 'justify-start'}`}>
                    <div
                      className={`max-w-[85%] rounded-[14px] p-3 text-xs space-y-1.5 shadow-xs ${
                        isMine
                          ? 'bg-[#D94204] text-white'
                          : 'bg-[#FFFDF9] dark:bg-[#18110D] border border-[#E2D5C5] dark:border-[#3A2C23] text-[#1C1410] dark:text-[#FBF5EC]'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-3 text-[10px] opacity-80">
                        <span className="font-bold">
                          {msg.sender_name} ({msg.sender_role === 'admin' ? 'Operations Desk' : 'Host'})
                        </span>
                        <span>{String(msg.created_at || '').slice(11, 16)}</span>
                      </div>

                      {/* Audio Voice Recording */}
                      {msg.message_type === 'audio' && msg.audio_url && (
                        <div className="space-y-1.5 pt-1">
                          <div className="flex items-center gap-1.5 font-semibold">
                            <Mic className="w-3.5 h-3.5" />
                            <span>{msg.content || 'Voice Note'}</span>
                          </div>
                          <audio
                            src={msg.audio_url}
                            controls
                            preload="metadata"
                            className="w-full max-w-[260px] h-8"
                          />
                        </div>
                      )}

                      {/* Callback Request Card */}
                      {msg.message_type === 'callback_request' && (
                        <div className="p-2.5 rounded-[10px] bg-black/10 dark:bg-white/5 space-y-1.5">
                          <div className="flex items-center justify-between gap-2 font-bold">
                            <span className="flex items-center gap-1.5">
                              <PhoneForwarded className="w-3.5 h-3.5" />
                              Request a Callback
                            </span>
                            <span className="uppercase text-[9px] px-1.5 py-0.5 rounded bg-white/20">
                              {msg.metadata?.callback_status || 'requested'}
                            </span>
                          </div>
                          <p>{msg.content}</p>
                          {msg.metadata?.preferred_time && (
                            <p className="text-[10.5px] opacity-90">
                              Preferred slot: <strong>{msg.metadata.preferred_time}</strong>
                            </p>
                          )}
                          {isAdmin && msg.metadata?.callback_status !== 'completed' && (
                            <div className="flex gap-1.5 pt-1">
                              <button
                                type="button"
                                onClick={() => handleUpdateCallbackStatus(msg.id, 'scheduled')}
                                className="px-2 py-0.5 rounded bg-white/20 hover:bg-white/30 text-[10px] font-semibold"
                              >
                                Mark Scheduled
                              </button>
                              <button
                                type="button"
                                onClick={() => handleUpdateCallbackStatus(msg.id, 'completed')}
                                className="px-2 py-0.5 rounded bg-[#22C55E] text-white text-[10px] font-semibold"
                              >
                                Mark Completed
                              </button>
                            </div>
                          )}
                        </div>
                      )}

                      {/* Inbuilt WebRTC Audio / Video Call Card */}
                      {msg.message_type === 'inbuilt_call' && (
                        <div className="p-2.5 rounded-[10px] bg-black/10 dark:bg-white/5 flex items-center justify-between gap-2">
                          <div className="flex items-center gap-2">
                            {msg.metadata?.media_type === 'video' ? (
                              <Video className="w-3.5 h-3.5 shrink-0" />
                            ) : (
                              <Phone className="w-3.5 h-3.5 shrink-0" />
                            )}
                            <span className="font-semibold">{msg.content}</span>
                          </div>
                          <span className="uppercase text-[9px] px-1.5 py-0.5 rounded bg-white/20 font-bold">
                            {msg.metadata?.status || 'logged'}
                          </span>
                        </div>
                      )}

                      {/* Standard Text / Quote / Addon (plus legacy fallback) */}
                      {(msg.message_type === 'text' ||
                        msg.message_type === 'quote_revision' ||
                        msg.message_type === 'addon_event' ||
                        msg.message_type === 'call_log' ||
                        msg.message_type === 'google_meet') && (
                        <p className="leading-relaxed whitespace-pre-wrap">{msg.content}</p>
                      )}
                    </div>
                  </div>
                );
              })}
              <div ref={messagesEndRef} />
            </div>

            {/* CHAT ACTIONS + INPUT COMPOSER (Completely hidden for Super Admin monitor-only mode!) */}
            {!isReadOnly ? (
              <div className="p-3 bg-[#FFFDF9] dark:bg-[#18110D] border-t border-[#E2D5C5] dark:border-[#3A2C23] space-y-2.5 shrink-0">
                {/* Inline Tool Popover: Callback Request */}
                {activeTool === 'callback' && (
                  <form
                    onSubmit={handleRequestCallback}
                    className="p-3 rounded-[12px] bg-[#F3EBE0] dark:bg-[#221914] border border-[#E2D5C5] dark:border-[#3A2C23] space-y-2 text-xs"
                  >
                    <div className="flex items-center justify-between font-bold">
                      <span>Request a Callback</span>
                      <button type="button" onClick={() => setActiveTool(null)}>
                        ✕
                      </button>
                    </div>
                    <input
                      type="text"
                      value={callbackTime}
                      onChange={(e) => setCallbackTime(e.target.value)}
                      placeholder="Preferred time (e.g. Today 5:30 PM)"
                      className="w-full h-8 px-2.5 rounded-[7px] bg-white dark:bg-[#18110D] border border-[#E2D5C5] dark:border-[#3A2C23]"
                    />
                    <input
                      type="text"
                      value={callbackNote}
                      onChange={(e) => setCallbackNote(e.target.value)}
                      placeholder="Topic or specific question..."
                      className="w-full h-8 px-2.5 rounded-[7px] bg-white dark:bg-[#18110D] border border-[#E2D5C5] dark:border-[#3A2C23]"
                    />
                    <button
                      type="submit"
                      className="w-full h-8 rounded-[7px] bg-[#D94204] text-white font-semibold"
                    >
                      Send Callback Request
                    </button>
                  </form>
                )}

                {/* Chat Quick Feature Toolbar: Inbuilt Audio Call, Video Call, Callback Request, Record Audio */}
                <div className="flex flex-wrap items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => startInbuiltCall('audio')}
                    disabled={Boolean(callState)}
                    className="px-2.5 py-1.5 rounded-[8px] bg-[#22C55E]/15 border border-[#22C55E]/40 hover:bg-[#22C55E]/25 disabled:opacity-45 text-[#15803D] dark:text-[#22C55E] text-[11px] font-bold flex items-center gap-1"
                    title="Start live inbuilt audio call over WebSocket"
                  >
                    <Phone className="w-3.5 h-3.5" />
                    <span>Call</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => startInbuiltCall('video')}
                    disabled={Boolean(callState)}
                    className="px-2.5 py-1.5 rounded-[8px] bg-[#D94204]/15 border border-[#D94204]/40 hover:bg-[#D94204]/25 disabled:opacity-45 text-[#D94204] dark:text-[#FA5A0F] text-[11px] font-bold flex items-center gap-1"
                    title="Start live inbuilt video call over WebSocket"
                  >
                    <Video className="w-3.5 h-3.5" />
                    <span>Video Call</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setActiveTool(activeTool === 'callback' ? null : 'callback')}
                    className="px-2.5 py-1.5 rounded-[8px] bg-[#F3EBE0] dark:bg-[#221914] border border-[#E2D5C5] dark:border-[#3A2C23] hover:border-[#D94204] text-[11px] font-semibold flex items-center gap-1"
                  >
                    <PhoneForwarded className="w-3.5 h-3.5 text-[#D94204]" />
                    <span>Request Callback</span>
                  </button>

                  {!isRecording ? (
                    <button
                      type="button"
                      onClick={startRecording}
                      disabled={uploadingAudio}
                      className="px-2.5 py-1.5 rounded-[8px] bg-[#F3EBE0] dark:bg-[#221914] border border-[#E2D5C5] dark:border-[#3A2C23] hover:border-[#C9362B] text-[11px] font-semibold flex items-center gap-1"
                    >
                      <Mic className="w-3.5 h-3.5 text-[#C9362B]" />
                      <span>{uploadingAudio ? 'Uploading...' : 'Record Audio'}</span>
                    </button>
                  ) : (
                    <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-[8px] bg-[#C9362B]/15 border border-[#C9362B]/40 text-[11px] font-bold text-[#C9362B]">
                      <span className="w-2 h-2 rounded-full bg-[#C9362B] animate-ping" />
                      <span>Rec {recordSeconds}s</span>
                      <button
                        type="button"
                        onClick={stopAndSendRecording}
                        className="px-2 py-0.5 rounded bg-[#C9362B] text-white text-[10px]"
                      >
                        Send
                      </button>
                      <button
                        type="button"
                        onClick={cancelRecording}
                        className="text-[10px] underline"
                      >
                        Cancel
                      </button>
                    </div>
                  )}

                  <input
                    ref={audioFileInputRef}
                    type="file"
                    accept="audio/*"
                    className="hidden"
                    onChange={handleAudioFileSelected}
                  />
                  <button
                    type="button"
                    onClick={() => audioFileInputRef.current?.click()}
                    className="p-1.5 rounded-[8px] bg-[#F3EBE0] dark:bg-[#221914] border border-[#E2D5C5] dark:border-[#3A2C23] text-[#877568] hover:text-[#1C1410]"
                    title="Attach audio recording clip"
                  >
                    <Paperclip className="w-3.5 h-3.5" />
                  </button>
                </div>

                {/* Text Message Input */}
                <form onSubmit={handleSendText} className="flex items-center gap-2">
                  <input
                    type="text"
                    value={textInput}
                    onChange={(e) => {
                      setTextInput(e.target.value);
                      sendTyping(Boolean(e.target.value.trim()));
                    }}
                    onBlur={() => sendTyping(false)}
                    placeholder="Write message, discuss pricing or add-ons..."
                    className="flex-1 h-10 px-3.5 rounded-[10px] bg-[#F3EBE0] dark:bg-[#221914] border border-[#E2D5C5] dark:border-[#3A2C23] text-xs text-[#1C1410] dark:text-[#FBF5EC] focus:border-[#D94204] outline-none"
                  />
                  <button
                    type="submit"
                    disabled={sendingMsg || !textInput.trim()}
                    className="h-10 px-4 rounded-[10px] bg-[#D94204] hover:bg-[#B53402] disabled:opacity-40 text-white text-xs font-semibold flex items-center gap-1.5 shrink-0"
                  >
                    <Send className="w-3.5 h-3.5" />
                    <span>Send</span>
                  </button>
                </form>
              </div>
            ) : (
              <div className="p-3 bg-[#FFFDF9] dark:bg-[#18110D] border-t border-[#E2D5C5] dark:border-[#3A2C23] text-center text-[11px] text-[#877568] shrink-0">
                Silent Oversight Mode · Live WebSocket stream &amp; audio playback enabled (Initiation disabled)
              </div>
            )}
          </div>

          {/* COLUMN 3: QUOTATIONS, ADD-ONS, DISCOUNTS/ADJUSTMENTS, T&C, OTP & FINAL INVOICE */}
          <div className="lg:col-span-4 bg-[#FFFDF9] dark:bg-[#18110D] flex flex-col min-h-[460px] lg:min-h-0">
            {/* Sub-Tabs */}
            <div className="grid grid-cols-3 p-2 gap-1.5 border-b border-[#E2D5C5] dark:border-[#3A2C23] bg-[#F3EBE0] dark:bg-[#140F0C] shrink-0">
              <button
                type="button"
                onClick={() => setRightTab('quotes')}
                className={`py-2 px-2 rounded-[8px] text-[11px] font-bold transition-all ${
                  rightTab === 'quotes'
                    ? 'bg-white dark:bg-[#221914] text-[#D94204] dark:text-[#FA5A0F] shadow-xs'
                    : 'text-[#57483E] dark:text-[#9E8B7C]'
                }`}
              >
                Quotes ({quotes.length})
              </button>
              <button
                type="button"
                onClick={() => setRightTab('addons')}
                className={`py-2 px-2 rounded-[8px] text-[11px] font-bold transition-all ${
                  rightTab === 'addons'
                    ? 'bg-white dark:bg-[#221914] text-[#D94204] dark:text-[#FA5A0F] shadow-xs'
                    : 'text-[#57483E] dark:text-[#9E8B7C]'
                }`}
              >
                Add-ons ({addons.length})
              </button>
              <button
                type="button"
                onClick={() => setRightTab('invoice')}
                className={`py-2 px-2 rounded-[8px] text-[11px] font-bold transition-all ${
                  rightTab === 'invoice'
                    ? 'bg-white dark:bg-[#221914] text-[#D94204] dark:text-[#FA5A0F] shadow-xs'
                    : 'text-[#57483E] dark:text-[#9E8B7C]'
                }`}
              >
                {invoice ? 'Final Invoice ✓' : 'Order & OTP'}
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-4 space-y-4">
              {/* TAB 1: QUOTES & NEGOTIATION */}
              {rightTab === 'quotes' && (
                <>
                  {/* Existing Revisions List */}
                  {quotes.length === 0 ? (
                    <div className="p-5 rounded-[12px] bg-[#F3EBE0] dark:bg-[#221914] border border-[#E2D5C5] dark:border-[#3A2C23] text-center text-xs text-[#877568]">
                      {isAdmin
                        ? 'Build and send the initial quotation revision below.'
                        : 'Awaiting initial quotation from our Production Desk. You can also propose add-ons or message in chat.'}
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {[...quotes].reverse().map((q) => (
                        <div
                          key={q.id}
                          className={`p-3.5 rounded-[14px] border space-y-2.5 text-xs ${
                            q.is_final
                              ? 'bg-[#22C55E]/5 border-[#22C55E]/40'
                              : 'bg-[#F3EBE0] dark:bg-[#221914] border-[#E2D5C5] dark:border-[#3A2C23]'
                          }`}
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="font-bold text-[#1C1410] dark:text-[#FBF5EC]">
                              Revision #{q.revision_no}
                            </span>
                            <div className="flex items-center gap-1.5">
                              {q.is_final && (
                                <span className="px-2 py-0.5 rounded-full bg-[#22C55E] text-white text-[10px] font-bold">
                                  FINAL QUOTE
                                </span>
                              )}
                              <span className="px-2 py-0.5 rounded-full bg-white dark:bg-[#18110D] border border-[#E2D5C5] dark:border-[#3A2C23] text-[10px] uppercase font-bold">
                                {q.status}
                              </span>
                            </div>
                          </div>

                          {/* Items */}
                          <div className="space-y-1 border-y border-[#E2D5C5] dark:border-[#3A2C23] py-2">
                            {q.items.map((it, idx) => (
                              <div key={idx} className="flex justify-between gap-2 text-[11px]">
                                <span className="text-[#57483E] dark:text-[#D4C4B4]">
                                  {it.title} × {it.quantity}
                                </span>
                                <span className="font-semibold">{formatINR(it.total)}</span>
                              </div>
                            ))}
                          </div>

                          {/* Breakdown */}
                          <div className="space-y-1 text-[11px]">
                            <div className="flex justify-between">
                              <span className="text-[#877568]">Subtotal</span>
                              <span>{formatINR(q.subtotal)}</span>
                            </div>
                            {q.discount_amount > 0 && (
                              <div className="flex justify-between text-[#15803D] font-medium">
                                <span>
                                  Discount ({q.discount_type === 'percent' ? `${q.discount_value}%` : 'Flat'})
                                </span>
                                <span>-{formatINR(q.discount_amount)}</span>
                              </div>
                            )}
                            {q.price_adjustment !== 0 && (
                              <div className="flex justify-between text-[#D94204] dark:text-[#FA5A0F] font-medium">
                                <span>
                                  {q.price_adjustment > 0 ? 'Price Increase' : 'Price Decrease'}
                                  {q.adjustment_reason ? ` (${q.adjustment_reason})` : ''}
                                </span>
                                <span>
                                  {q.price_adjustment > 0 ? '+' : '-'}
                                  {formatINR(Math.abs(q.price_adjustment))}
                                </span>
                              </div>
                            )}
                            <div className="flex justify-between text-[#877568]">
                              <span>GST ({q.tax_percent}%)</span>
                              <span>{formatINR(q.tax_amount)}</span>
                            </div>
                            <div className="flex justify-between text-sm font-bold pt-1 border-t border-[#E2D5C5] dark:border-[#3A2C23]">
                              <span>Grand Total</span>
                              <span className="text-[#D94204] dark:text-[#FA5A0F]">{formatINR(q.grand_total)}</span>
                            </div>
                          </div>

                          {q.notes && (
                            <p className="text-[11px] italic text-[#57483E] dark:text-[#D4C4B4]">
                              Note: {q.notes}
                            </p>
                          )}

                          {/* User Negotiation / Agreement Buttons */}
                          {isUser && lead.lifecycle_stage !== 'INVOICE_GENERATED' && q.id === latestQuote?.id && (
                            <div className="pt-1 flex flex-wrap gap-2">
                              {q.is_final && lead.admin_agreed && !lead.user_agreed && (
                                <button
                                  type="button"
                                  onClick={() => handleUserAgreeFinalQuote(q.id)}
                                  className="flex-1 py-2 px-3 rounded-[8px] bg-[#22C55E] hover:bg-[#16A34A] text-white font-bold flex items-center justify-center gap-1.5"
                                >
                                  <CheckCircle2 className="w-3.5 h-3.5" />
                                  <span>Agree to Final Quote</span>
                                </button>
                              )}
                              {!lead.user_agreed && (
                                <button
                                  type="button"
                                  onClick={() => setCounterQuoteId(counterQuoteId === q.id ? null : q.id)}
                                  className="flex-1 py-2 px-3 rounded-[8px] border border-[#D94204] text-[#D94204] dark:text-[#FA5A0F] font-semibold"
                                >
                                  Negotiate / Counter
                                </button>
                              )}
                            </div>
                          )}

                          {/* Counter Form */}
                          {isUser && counterQuoteId === q.id && (
                            <form
                              onSubmit={handleCounterQuote}
                              className="p-2.5 rounded-[9px] bg-white dark:bg-[#18110D] border border-[#E2D5C5] dark:border-[#3A2C23] space-y-2"
                            >
                              <input
                                type="number"
                                value={counterTarget}
                                onChange={(e) => setCounterTarget(e.target.value)}
                                placeholder="Target total ₹ (optional)"
                                className="w-full h-8 px-2.5 rounded-[7px] bg-[#F3EBE0] dark:bg-[#221914] text-xs"
                              />
                              <textarea
                                rows={2}
                                required
                                value={counterNote}
                                onChange={(e) => setCounterNote(e.target.value)}
                                placeholder="Explain discount or scope adjustment requested..."
                                className="w-full p-2 rounded-[7px] bg-[#F3EBE0] dark:bg-[#221914] text-xs"
                              />
                              <button
                                type="submit"
                                className="w-full h-8 rounded-[7px] bg-[#D94204] text-white font-semibold"
                              >
                                Send Negotiation Request
                              </button>
                            </form>
                          )}

                          {/* Admin Mark Existing Quote as Final */}
                          {isAdmin && !q.is_final && lead.lifecycle_stage !== 'INVOICE_GENERATED' && q.id === latestQuote?.id && (
                            <button
                              type="button"
                              onClick={() => handleProposeFinalExistingQuote(q.id)}
                              className="w-full py-2 rounded-[8px] bg-[#1C1410] dark:bg-[#FA5A0F] text-white font-semibold"
                            >
                              Propose Revision #{q.revision_no} as Final Quotation
                            </button>
                          )}
                        </div>
                      ))}
                    </div>
                  )}

                  {/* ADMIN QUOTE BUILDER (Discounts + Price Increase/Decrease + Add-ons Import) */}
                  {isAdmin && lead.lifecycle_stage !== 'INVOICE_GENERATED' && (
                    <form
                      onSubmit={handleSendQuoteRevision}
                      className="p-4 rounded-[14px] bg-[#F3EBE0] dark:bg-[#221914] border border-[#E2D5C5] dark:border-[#3A2C23] space-y-3 text-xs"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-bold text-[#1C1410] dark:text-[#FBF5EC]">
                          Create Quote Revision #{quotes.length + 1}
                        </span>
                        <button
                          type="button"
                          onClick={importApprovedAddonsToQuote}
                          className="text-[10.5px] font-semibold text-[#D94204] hover:underline"
                        >
                          + Import Approved Add-ons
                        </button>
                      </div>

                      {/* Line Items */}
                      <div className="space-y-2">
                        {quoteItems.map((item, idx) => (
                          <div
                            key={idx}
                            className="p-2 rounded-[9px] bg-white dark:bg-[#18110D] border border-[#E2D5C5] dark:border-[#3A2C23] space-y-1.5"
                          >
                            <div className="flex items-center gap-1.5">
                              <input
                                type="text"
                                required
                                value={item.title}
                                onChange={(e) => {
                                  const next = [...quoteItems];
                                  next[idx] = { ...next[idx], title: e.target.value };
                                  setQuoteItems(next);
                                }}
                                placeholder="Item title"
                                className="flex-1 h-7 px-2 rounded bg-[#F3EBE0] dark:bg-[#221914] text-[11px]"
                              />
                              <button
                                type="button"
                                onClick={() => setQuoteItems(quoteItems.filter((_, i) => i !== idx))}
                                className="p-1 text-[#C9362B]"
                                title="Remove line item"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                            <div className="grid grid-cols-3 gap-1.5">
                              <input
                                type="text"
                                value={item.category}
                                onChange={(e) => {
                                  const next = [...quoteItems];
                                  next[idx] = { ...next[idx], category: e.target.value };
                                  setQuoteItems(next);
                                }}
                                placeholder="Category"
                                className="h-7 px-2 rounded bg-[#F3EBE0] dark:bg-[#221914] text-[11px]"
                              />
                              <input
                                type="number"
                                min="1"
                                value={item.quantity}
                                onChange={(e) => {
                                  const next = [...quoteItems];
                                  next[idx] = { ...next[idx], quantity: e.target.value };
                                  setQuoteItems(next);
                                }}
                                placeholder="Qty"
                                className="h-7 px-2 rounded bg-[#F3EBE0] dark:bg-[#221914] text-[11px]"
                              />
                              <input
                                type="number"
                                min="0"
                                value={item.unit_price}
                                onChange={(e) => {
                                  const next = [...quoteItems];
                                  next[idx] = { ...next[idx], unit_price: e.target.value };
                                  setQuoteItems(next);
                                }}
                                placeholder="Unit ₹"
                                className="h-7 px-2 rounded bg-[#F3EBE0] dark:bg-[#221914] text-[11px]"
                              />
                            </div>
                          </div>
                        ))}
                        <button
                          type="button"
                          onClick={() =>
                            setQuoteItems([
                              ...quoteItems,
                              { title: '', category: 'Service', quantity: 1, unit_price: 25000 },
                            ])
                          }
                          className="w-full py-1.5 rounded-[8px] border border-dashed border-[#877568] text-[11px] font-semibold flex items-center justify-center gap-1"
                        >
                          <Plus className="w-3.5 h-3.5" />
                          <span>Add Line Item</span>
                        </button>
                      </div>

                      {/* Discount Controls */}
                      <div className="grid grid-cols-2 gap-2">
                        <div>
                          <label className="block text-[10px] font-bold uppercase text-[#877568] mb-1">
                            Discount Type
                          </label>
                          <select
                            value={discountType}
                            onChange={(e) => setDiscountType(e.target.value)}
                            className="w-full h-8 px-2 rounded bg-white dark:bg-[#18110D] border border-[#E2D5C5] dark:border-[#3A2C23] text-xs"
                          >
                            <option value="flat">Flat (₹)</option>
                            <option value="percent">Percent (%)</option>
                          </select>
                        </div>
                        <div>
                          <label className="block text-[10px] font-bold uppercase text-[#877568] mb-1">
                            Discount Value
                          </label>
                          <input
                            type="number"
                            min="0"
                            value={discountValue}
                            onChange={(e) => setDiscountValue(e.target.value)}
                            className="w-full h-8 px-2 rounded bg-white dark:bg-[#18110D] border border-[#E2D5C5] dark:border-[#3A2C23] text-xs"
                          />
                        </div>
                      </div>

                      {/* Price Increase / Decrease */}
                      <div className="space-y-1.5">
                        <label className="block text-[10px] font-bold uppercase text-[#877568]">
                          Admin Price Increase / Decrease
                        </label>
                        <div className="grid grid-cols-2 gap-2">
                          <select
                            value={adjustmentDirection}
                            onChange={(e) => setAdjustmentDirection(e.target.value)}
                            className="h-8 px-2 rounded bg-white dark:bg-[#18110D] border border-[#E2D5C5] dark:border-[#3A2C23] text-xs"
                          >
                            <option value="increase">+ Price Increase</option>
                            <option value="decrease">- Price Decrease</option>
                          </select>
                          <input
                            type="number"
                            min="0"
                            value={adjustmentAmount}
                            onChange={(e) => setAdjustmentAmount(e.target.value)}
                            placeholder="Amount ₹"
                            className="h-8 px-2 rounded bg-white dark:bg-[#18110D] border border-[#E2D5C5] dark:border-[#3A2C23] text-xs"
                          />
                        </div>
                        <input
                          type="text"
                          value={adjustmentReason}
                          onChange={(e) => setAdjustmentReason(e.target.value)}
                          placeholder="Reason for price increase/decrease (optional)"
                          className="w-full h-8 px-2 rounded bg-white dark:bg-[#18110D] border border-[#E2D5C5] dark:border-[#3A2C23] text-xs"
                        />
                      </div>

                      <div className="grid grid-cols-2 gap-2">
                        <div>
                          <label className="block text-[10px] font-bold uppercase text-[#877568] mb-1">
                            GST %
                          </label>
                          <input
                            type="number"
                            min="0"
                            max="28"
                            value={taxPercent}
                            onChange={(e) => setTaxPercent(e.target.value)}
                            className="w-full h-8 px-2 rounded bg-white dark:bg-[#18110D] border border-[#E2D5C5] dark:border-[#3A2C23] text-xs"
                          />
                        </div>
                        <div className="flex flex-col justify-end text-right">
                          <span className="text-[10px] text-[#877568]">Computed Total</span>
                          <span className="text-base font-bold text-[#D94204] dark:text-[#FA5A0F]">
                            {formatINR(builderGrandTotal)}
                          </span>
                        </div>
                      </div>

                      <textarea
                        rows={2}
                        value={quoteNotes}
                        onChange={(e) => setQuoteNotes(e.target.value)}
                        placeholder="Revision notes for the Host..."
                        className="w-full p-2 rounded bg-white dark:bg-[#18110D] border border-[#E2D5C5] dark:border-[#3A2C23] text-xs"
                      />

                      <label className="flex items-center gap-2 text-xs font-semibold cursor-pointer">
                        <input
                          type="checkbox"
                          checked={markAsFinal}
                          onChange={(e) => setMarkAsFinal(e.target.checked)}
                          className="accent-[#D94204]"
                        />
                        <span>Mark this revision as Final Quotation</span>
                      </label>

                      <button
                        type="submit"
                        disabled={sendingQuote}
                        className="w-full h-10 rounded-[9px] bg-[#D94204] hover:bg-[#B53402] text-white font-semibold"
                      >
                        {sendingQuote ? 'Sending Revision...' : `Send Quote Revision #${quotes.length + 1}`}
                      </button>
                    </form>
                  )}
                </>
              )}

              {/* TAB 2: ADD-ONS FROM BOTH SIDES */}
              {rightTab === 'addons' && (
                <div className="space-y-3 text-xs">
                  {!isReadOnly && lead.lifecycle_stage !== 'INVOICE_GENERATED' && (
                    <form
                      onSubmit={handleProposeAddon}
                      className="p-3.5 rounded-[12px] bg-[#F3EBE0] dark:bg-[#221914] border border-[#E2D5C5] dark:border-[#3A2C23] space-y-2.5"
                    >
                      <span className="font-bold block">
                        Propose Add-on ({isAdmin ? 'Operations Desk' : 'Host'})
                      </span>
                      <input
                        type="text"
                        required
                        value={addonTitle}
                        onChange={(e) => setAddonTitle(e.target.value)}
                        placeholder="e.g. Live Percussionist / Cold Sparklers / Extra Drone"
                        className="w-full h-9 px-2.5 rounded-[8px] bg-white dark:bg-[#18110D] border border-[#E2D5C5] dark:border-[#3A2C23]"
                      />
                      <input
                        type="number"
                        min="0"
                        value={addonPrice}
                        onChange={(e) => setAddonPrice(e.target.value)}
                        placeholder="Proposed Price ₹ (e.g. 25000)"
                        className="w-full h-9 px-2.5 rounded-[8px] bg-white dark:bg-[#18110D] border border-[#E2D5C5] dark:border-[#3A2C23]"
                      />
                      <input
                        type="text"
                        value={addonDesc}
                        onChange={(e) => setAddonDesc(e.target.value)}
                        placeholder="Details / scope note (optional)"
                        className="w-full h-9 px-2.5 rounded-[8px] bg-white dark:bg-[#18110D] border border-[#E2D5C5] dark:border-[#3A2C23]"
                      />
                      <button
                        type="submit"
                        disabled={submittingAddon}
                        className="w-full h-9 rounded-[8px] bg-[#D94204] text-white font-semibold"
                      >
                        {submittingAddon ? 'Submitting...' : 'Propose Add-on'}
                      </button>
                    </form>
                  )}

                  {addons.length === 0 ? (
                    <div className="p-4 text-center text-[#877568] bg-[#F3EBE0] dark:bg-[#221914] rounded-[12px]">
                      No add-ons proposed yet.
                    </div>
                  ) : (
                    addons.map((a) => (
                      <div
                        key={a.id}
                        className="p-3 rounded-[12px] bg-[#F3EBE0] dark:bg-[#221914] border border-[#E2D5C5] dark:border-[#3A2C23] space-y-2"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <span className="font-bold text-[#1C1410] dark:text-[#FBF5EC] block">{a.title}</span>
                            <span className="text-[10.5px] text-[#877568]">
                              By {a.proposed_by_name} ({a.proposed_by_role === 'admin' ? 'Admin' : 'Host'})
                            </span>
                          </div>
                          <span className="font-bold text-[#D94204] dark:text-[#FA5A0F]">
                            {formatINR(a.proposed_price)}
                          </span>
                        </div>
                        {a.description && <p className="text-[11px] text-[#57483E] dark:text-[#D4C4B4]">{a.description}</p>}
                        <div className="flex items-center justify-between pt-1">
                          <span
                            className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded-full ${
                              a.status === 'approved'
                                ? 'bg-[#22C55E]/15 text-[#22C55E]'
                                : a.status === 'rejected'
                                ? 'bg-[#C9362B]/15 text-[#C9362B]'
                                : 'bg-[#C78A2B]/15 text-[#C78A2B]'
                            }`}
                          >
                            {a.status}
                          </span>
                          {!isReadOnly &&
                            a.status === 'pending' &&
                            (isAdmin || (isUser && a.proposed_by_role === 'admin')) && (
                              <div className="flex gap-1.5">
                                <button
                                  type="button"
                                  onClick={() => handleAddonAction(a.id, 'approve')}
                                  className="px-2.5 py-1 rounded bg-[#22C55E] text-white text-[10.5px] font-semibold"
                                >
                                  Approve
                                </button>
                                <button
                                  type="button"
                                  onClick={() => handleAddonAction(a.id, 'reject')}
                                  className="px-2.5 py-1 rounded bg-[#C9362B] text-white text-[10.5px] font-semibold"
                                >
                                  Decline
                                </button>
                              </div>
                            )}
                        </div>
                      </div>
                    ))
                  )}
                </div>
              )}

              {/* TAB 3: AGREEMENT, TERMS & CONDITIONS, OTP & FINAL INVOICE */}
              {rightTab === 'invoice' && (
                <div className="space-y-4 text-xs">
                  {/* State 1: Not yet agreed by both */}
                  {!lead.admin_agreed || !lead.user_agreed ? (
                    <div className="p-4 rounded-[12px] bg-[#F3EBE0] dark:bg-[#221914] border border-[#E2D5C5] dark:border-[#3A2C23] space-y-2">
                      <span className="font-bold text-sm block">Agreement Pending</span>
                      <p className="text-[#57483E] dark:text-[#D4C4B4] leading-relaxed">
                        Once negotiations conclude, the Admin marks a quotation revision as <strong>Final Quotation</strong> and the Host clicks <strong>Agree to Final Quote</strong>. Terms &amp; Conditions and OTP invoice verification unlock immediately afterward.
                      </p>
                      <div className="pt-2 space-y-1 text-[11px]">
                        <div>Admin Proposed Final: {lead.admin_agreed ? '✓ Yes' : 'Pending'}</div>
                        <div>Host Agreed Final: {lead.user_agreed ? '✓ Yes' : 'Pending'}</div>
                      </div>
                    </div>
                  ) : null}

                  {/* State 2: Agreed -> Terms & Conditions */}
                  {lead.admin_agreed && lead.user_agreed && !lead.terms_accepted && (
                    <div className="p-4 rounded-[14px] bg-[#F3EBE0] dark:bg-[#221914] border border-[#E2D5C5] dark:border-[#3A2C23] space-y-3">
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-sm">Terms &amp; Conditions</span>
                        <span className="font-bold text-[#D94204]">{formatINR(finalQuote?.grand_total)}</span>
                      </div>
                      <div className="p-3 rounded-[9px] bg-white dark:bg-[#18110D] border border-[#E2D5C5] dark:border-[#3A2C23] max-h-40 overflow-y-auto space-y-2 text-[11px] text-[#57483E] dark:text-[#D4C4B4]">
                        <p>
                          <strong>1. Final Scope Lock:</strong> This order locks Final Quotation Revision #{finalQuote?.revision_no} for {lead.event_type.toUpperCase()} on {lead.event_date} at {lead.event_time} ({lead.guest_count} guests) at {lead.place_name}.
                        </p>
                        <p>
                          <strong>2. In-Platform Execution:</strong> All order modifications, add-ons, and payments are governed exclusively by Udhbhava Event Production digital invoices.
                        </p>
                        <p>
                          <strong>3. Venue &amp; Logistics Compliance:</strong> Client confirms accuracy of pinned OpenStreetMap venue coordinates ({lead.latitude?.toFixed(4)}, {lead.longitude?.toFixed(4)}).
                        </p>
                        <p>
                          <strong>4. OTP Authorization:</strong> Entering the verification OTP constitutes legally binding digital acceptance and immediately generates the official invoice.
                        </p>
                      </div>

                      {isUser ? (
                        <>
                          <label className="flex items-start gap-2 cursor-pointer">
                            <input
                              type="checkbox"
                              checked={termsChecked}
                              onChange={(e) => setTermsChecked(e.target.checked)}
                              className="mt-0.5 accent-[#D94204]"
                            />
                            <span className="text-[11.5px] font-medium">
                              I agree to the Udhbhava Event Production Terms &amp; Conditions and authorize OTP generation for final invoice issuance.
                            </span>
                          </label>
                          <button
                            type="button"
                            disabled={!termsChecked || otpBusy}
                            onClick={handleAcceptTermsAndSendOtp}
                            className="w-full h-10 rounded-[9px] bg-[#D94204] hover:bg-[#B53402] disabled:opacity-45 text-white font-semibold"
                          >
                            {otpBusy ? 'Generating OTP...' : 'Accept Terms & Generate OTP'}
                          </button>
                        </>
                      ) : (
                        <p className="text-[11px] text-[#C78A2B] font-semibold">
                          Awaiting Host acceptance of Terms &amp; Conditions.
                        </p>
                      )}
                    </div>
                  )}

                  {/* State 3: Terms Accepted -> Enter OTP */}
                  {lead.terms_accepted && lead.lifecycle_stage === 'OTP_SENT' && !invoice && (
                    <div className="p-4 rounded-[14px] bg-[#F3EBE0] dark:bg-[#221914] border border-[#D94204]/40 space-y-3">
                      <div className="flex items-center gap-2 text-[#D94204] dark:text-[#FA5A0F] font-bold">
                        <KeyRound className="w-4 h-4" />
                        <span>Invoice Confirmation OTP</span>
                      </div>

                      {isUser ? (
                        <form onSubmit={handleVerifyInvoiceOtp} className="space-y-3">
                          <p className="text-[11px] text-[#57483E] dark:text-[#D4C4B4]">
                            Enter the 6-digit OTP to verify your consent and issue the Final Invoice for {formatINR(finalQuote?.grand_total)}.
                          </p>
                          {demoInvoiceOtp && (
                            <div
                              onClick={() => setOtpInput(demoInvoiceOtp)}
                              className="cursor-pointer p-2.5 rounded-[8px] bg-[#D94204]/10 border border-[#D94204]/30 text-center"
                            >
                              <span className="text-[11px] font-medium text-[#D94204] dark:text-[#FA5A0F]">
                                Security OTP: <strong className="font-mono text-sm tracking-widest">{demoInvoiceOtp}</strong> (Click to fill)
                              </span>
                            </div>
                          )}
                          <input
                            type="text"
                            maxLength={6}
                            required
                            value={otpInput}
                            onChange={(e) => setOtpInput(e.target.value.replace(/[^0-9]/g, ''))}
                            placeholder="Enter 6-digit OTP"
                            className="w-full h-11 px-3 rounded-[9px] bg-white dark:bg-[#18110D] border border-[#E2D5C5] dark:border-[#3A2C23] text-center font-mono text-lg tracking-[0.35em]"
                          />
                          <div className="flex gap-2">
                            <button
                              type="submit"
                              disabled={otpBusy}
                              className="flex-1 h-10 rounded-[9px] bg-[#22C55E] hover:bg-[#16A34A] text-white font-bold"
                            >
                              {otpBusy ? 'Verifying...' : 'Verify OTP & Generate Invoice'}
                            </button>
                            <button
                              type="button"
                              onClick={handleResendInvoiceOtp}
                              disabled={otpBusy}
                              className="px-3 h-10 rounded-[9px] border border-[#E2D5C5] dark:border-[#3A2C23] font-semibold"
                            >
                              Resend
                            </button>
                          </div>
                        </form>
                      ) : (
                        <p className="text-[11px] text-[#57483E] dark:text-[#D4C4B4]">
                          Host accepted Terms &amp; Conditions. 6-digit verification OTP has been dispatched to the Host. Final Invoice will generate automatically upon OTP confirmation.
                        </p>
                      )}
                    </div>
                  )}

                  {/* State 4: Final Invoice Generated */}
                  {invoice && (
                    <div className="p-4 rounded-[14px] bg-[#22C55E]/5 border border-[#22C55E]/40 space-y-3">
                      <div className="flex items-center justify-between">
                        <div>
                          <span className="text-[10px] font-bold uppercase text-[#22C55E] block">
                            OTP-Verified Final Invoice
                          </span>
                          <span className="text-base font-mono font-bold text-[#1C1410] dark:text-[#FBF5EC]">
                            {invoice.invoice_number}
                          </span>
                        </div>
                        <ShieldCheck className="w-7 h-7 text-[#22C55E]" />
                      </div>

                      <div className="p-3 rounded-[10px] bg-white dark:bg-[#18110D] border border-[#E2D5C5] dark:border-[#3A2C23] space-y-1.5 text-[11px]">
                        <div className="flex justify-between">
                          <span className="text-[#877568]">Host</span>
                          <span className="font-bold">{invoice.client_name}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-[#877568]">Event</span>
                          <span className="font-bold capitalize">
                            {invoice.event_type} · {invoice.guest_count} guests
                          </span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-[#877568]">Date &amp; Time</span>
                          <span className="font-bold">
                            {invoice.event_date} · {invoice.event_time}
                          </span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-[#877568]">Negotiation Rounds</span>
                          <span className="font-bold">{invoice.negotiation_rounds}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-[#877568]">Discount Applied</span>
                          <span className="text-[#15803D] font-bold">-{formatINR(invoice.discount_amount)}</span>
                        </div>
                        {invoice.price_adjustment !== 0 && (
                          <div className="flex justify-between">
                            <span className="text-[#877568]">Price Adjustment</span>
                            <span className="font-bold">
                              {invoice.price_adjustment > 0 ? '+' : '-'}
                              {formatINR(Math.abs(invoice.price_adjustment))}
                            </span>
                          </div>
                        )}
                        <div className="flex justify-between">
                          <span className="text-[#877568]">GST ({invoice.tax_percent}%)</span>
                          <span className="font-bold">{formatINR(invoice.tax_amount)}</span>
                        </div>
                        <div className="flex justify-between pt-1.5 border-t border-[#E2D5C5] dark:border-[#3A2C23] text-sm font-bold text-[#D94204] dark:text-[#FA5A0F]">
                          <span>Final Invoice Total</span>
                          <span>{formatINR(invoice.grand_total)}</span>
                        </div>
                      </div>

                      <div className="text-[10.5px] text-[#877568] space-y-0.5">
                        <div>T&amp;C Accepted: {invoice.terms_accepted_at}</div>
                        <div>OTP Verified: {invoice.otp_verified_at}</div>
                      </div>

                      <a
                        href={pdfDownloadUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="w-full h-10 rounded-[9px] bg-[#D94204] hover:bg-[#B53402] text-white font-semibold flex items-center justify-center gap-2 shadow-sm"
                      >
                        <Download className="w-4 h-4" />
                        <span>Download Official PDF Invoice</span>
                      </a>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

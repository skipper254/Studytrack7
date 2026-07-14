/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from 'react';
import { 
  MessageSquare, 
  Send, 
  Hash, 
  Users, 
  BookOpen, 
  Sparkles, 
  PlusCircle, 
  UserCheck 
} from 'lucide-react';
import { UserProfile, ChatRoom, ChatMessage } from '../types';
import { getModulesForSemester } from '../data/curriculum';

interface StudyHubViewProps {
  user: UserProfile;
  chatRooms: ChatRoom[];
  messages: ChatMessage[];
  onSendMessage: (roomId: string, text: string) => Promise<void>;
  onJoinRoom: (roomId: string) => Promise<void>;
}

export default function StudyHubView({ 
  user, 
  chatRooms, 
  messages, 
  onSendMessage, 
  onJoinRoom 
}: StudyHubViewProps) {
  
  // Find standard modules for student
  const studentModules = getModulesForSemester(user.year, user.semester);
  
  // Find current year/sem general room and module rooms
  const matchingRooms = chatRooms.filter(room => {
    // Show rooms for their specific year and semester
    return room.targetYear === user.year && room.targetSemester === user.semester;
  });

  const [activeRoomId, setActiveRoomId] = useState<string>(() => {
    const generalRoom = matchingRooms.find(r => r.roomType === 'year');
    return generalRoom ? generalRoom.id : (matchingRooms[0]?.id || 'general');
  });

  // Automatically select the cohort general chat room once the rooms are loaded from Firestore
  useEffect(() => {
    if (activeRoomId === 'general' && matchingRooms.length > 0) {
      const generalRoom = matchingRooms.find(r => r.roomType === 'year');
      setActiveRoomId(generalRoom ? generalRoom.id : matchingRooms[0].id);
    }
  }, [matchingRooms, activeRoomId]);

  const [inputText, setInputText] = useState('');
  const [isSending, setIsSending] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const activeRoom = chatRooms.find(r => r.id === activeRoomId);

  // Filter messages for current room
  const activeRoomMessages = messages
    .filter(msg => msg.roomId === activeRoomId)
    .sort((a, b) => {
      const timeA = a.timestamp?.seconds ? a.timestamp.seconds * 1000 : new Date(a.timestamp).getTime();
      const timeB = b.timestamp?.seconds ? b.timestamp.seconds * 1000 : new Date(b.timestamp).getTime();
      return timeA - timeB;
    });

  // Auto scroll to bottom
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [activeRoomMessages]);

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputText.trim() || isSending) return;

    const textToSend = inputText.trim();
    setInputText('');
    setIsSending(true);

    try {
      await onSendMessage(activeRoomId, textToSend);
    } catch (err) {
      console.error(err);
    } finally {
      setIsSending(false);
    }
  };

  const formatMessageTime = (timestamp: any) => {
    if (!timestamp) return '';
    let date: Date;
    if (timestamp.seconds) {
      date = new Date(timestamp.seconds * 1000);
    } else {
      date = new Date(timestamp);
    }
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  return (
    <div className="h-[calc(100vh-12rem)] flex border border-slate-200 bg-white rounded-2xl overflow-hidden shadow-xs">
      
      {/* Left panel: Channels List */}
      <div className="w-64 border-r border-slate-200 flex flex-col bg-slate-50 flex-shrink-0">
        <div className="p-4 border-b border-slate-200 bg-white flex items-center gap-2">
          <Users className="w-4 h-4 text-slate-500" />
          <span className="text-xs font-bold text-slate-700 uppercase tracking-wider">
            Study Chambers
          </span>
        </div>

        <div className="flex-1 p-2 space-y-4 overflow-y-auto" id="chat-rooms-list">
          {/* General Year Rooms */}
          <div>
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest px-2.5">
              General Cohorts
            </span>
            <div className="mt-1 space-y-0.5">
              {matchingRooms
                .filter(r => r.roomType === 'year')
                .map(room => {
                  const isActive = activeRoomId === room.id;
                  return (
                    <button
                      key={room.id}
                      onClick={() => {
                        setActiveRoomId(room.id);
                        onJoinRoom(room.id);
                      }}
                      className={`w-full text-left flex items-center gap-2.5 px-3 py-2 text-xs font-semibold rounded-xl transition ${
                        isActive 
                          ? 'bg-blue-600 text-white shadow-sm shadow-blue-600/10' 
                          : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/50'
                      }`}
                      id={`chatroom-btn-${room.id}`}
                    >
                      <Hash className={`w-3.5 h-3.5 ${isActive ? 'text-white' : 'text-slate-400'}`} />
                      <span className="truncate">{room.roomName}</span>
                    </button>
                  );
                })}
            </div>
          </div>

          {/* Module Rooms */}
          <div>
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest px-2.5">
              Module Study Hubs
            </span>
            <div className="mt-1 space-y-0.5">
              {matchingRooms
                .filter(r => r.roomType === 'module')
                .map(room => {
                  const isActive = activeRoomId === room.id;
                  return (
                    <button
                      key={room.id}
                      onClick={() => {
                        setActiveRoomId(room.id);
                        onJoinRoom(room.id);
                      }}
                      className={`w-full text-left flex items-center gap-2.5 px-3 py-2 text-xs font-semibold rounded-xl transition ${
                        isActive 
                          ? 'bg-blue-600 text-white shadow-sm shadow-blue-600/10' 
                          : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/50'
                      }`}
                      id={`chatroom-btn-${room.id}`}
                    >
                      <BookOpen className={`w-3.5 h-3.5 ${isActive ? 'text-white' : 'text-slate-400'}`} />
                      <span className="truncate font-mono">{room.id} Hub</span>
                    </button>
                  );
                })}
            </div>
          </div>
        </div>

        {/* Info footer */}
        <div className="p-3 bg-white border-t border-slate-100 text-center">
          <p className="text-[9px] text-slate-400 font-semibold font-mono uppercase">
            Auto-Joined on Login
          </p>
        </div>
      </div>

      {/* Right panel: Chat Feed and Input */}
      <div className="flex-1 flex flex-col bg-white">
        
        {/* Chat header */}
        <div className="h-14 px-5 border-b border-slate-200 flex items-center justify-between bg-slate-50/40">
          <div className="flex items-center gap-2.5">
            {activeRoom?.roomType === 'year' ? (
              <Hash className="w-4 h-4 text-blue-600" />
            ) : (
              <BookOpen className="w-4 h-4 text-blue-600" />
            )}
            <div>
              <h3 className="text-xs font-bold text-slate-950">
                {activeRoom ? activeRoom.roomName : 'General Study Channel'}
              </h3>
              <p className="text-[10px] text-slate-500 leading-none mt-0.5">
                {activeRoom?.roomType === 'year' ? 'Combined group class' : `Module study and exam revision`}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1 bg-blue-50 text-blue-800 text-[10px] font-bold px-2 py-0.5 rounded-full border border-blue-100">
            <UserCheck className="w-3 h-3" />
            <span>Active Student Room</span>
          </div>
        </div>

        {/* Message Feed list */}
        <div className="flex-1 p-5 overflow-y-auto space-y-4 bg-slate-50/20" id="chat-messages-container">
          {activeRoomMessages.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center p-6">
              <MessageSquare className="w-10 h-10 text-slate-300" />
              <p className="text-xs font-bold text-slate-800 mt-2">Welcome to the Chamber!</p>
              <p className="text-[11px] text-slate-400 mt-1 max-w-xs">
                This is a brand new discussion space. Post your queries or discuss assignments on {activeRoom?.roomName}.
              </p>
            </div>
          ) : (
            activeRoomMessages.map((msg, index) => {
              const isMe = msg.senderReg === user.regNumber;
              return (
                <div 
                  key={msg.id || index}
                  className={`flex flex-col ${isMe ? 'items-end' : 'items-start'}`}
                >
                  <div className={`max-w-[70%] rounded-2xl px-4 py-2.5 text-xs ${
                    isMe 
                      ? 'bg-blue-600 text-white rounded-tr-none' 
                      : 'bg-white text-slate-900 border border-slate-200 rounded-tl-none shadow-xs'
                  }`}>
                    {/* Sender Label */}
                    {!isMe && (
                      <div className="flex items-center gap-1.5 mb-1 text-[10px] font-bold text-blue-700 font-sans">
                        <span>{msg.senderName}</span>
                        <span className="text-slate-300">•</span>
                        <span className="font-mono text-[9px] text-slate-400">{msg.senderReg}</span>
                      </div>
                    )}
                    
                    {/* Text content */}
                    <p className="leading-relaxed font-sans">{msg.text}</p>
                    
                    {/* Timestamp inside bubble */}
                    <p className={`text-[9px] mt-1 text-right font-medium font-mono ${isMe ? 'text-blue-200' : 'text-slate-400'}`}>
                      {formatMessageTime(msg.timestamp)}
                    </p>
                  </div>
                </div>
              );
            })
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Chat form Input */}
        <div className="p-4 border-t border-slate-200 bg-white">
          <form onSubmit={handleSend} className="flex gap-2.5" id="chat-message-form">
            <input
              type="text"
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              placeholder={`Send a message to ${activeRoom?.roomName || 'Hub'}...`}
              className="flex-1 px-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 placeholder-slate-400 focus:bg-white focus:outline-none focus:border-blue-600 focus:ring-1 focus:ring-blue-600 transition"
              required
            />
            <button
              type="submit"
              disabled={!inputText.trim() || isSending}
              className="px-4 py-2 bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white font-bold rounded-xl flex items-center justify-center cursor-pointer transition flex-shrink-0"
              id="send-chat-btn"
            >
              <Send className="w-3.5 h-3.5" />
            </button>
          </form>
        </div>

      </div>
    </div>
  );
}

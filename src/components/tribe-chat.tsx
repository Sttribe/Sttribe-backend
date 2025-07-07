import { useState, useRef } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Avatar, AvatarFallback, AvatarImage } from "./ui/avatar";
import { Badge } from "./ui/badge";
import { Send, MessageCircle, Star, ThumbsUp, Heart, Smile, Image, Paperclip, AtSign } from "lucide-react";
import { apiRequest, queryClient } from "../lib/queryClient";
import { useToast } from "../hooks/use-toast";
import { format } from "date-fns";

interface TribeChatProps {
  tribeId: string;
  tribeName: string;
}

export function TribeChat({ tribeId, tribeName }: TribeChatProps) {
  const [message, setMessage] = useState("");
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);
  const [replyingTo, setReplyingTo] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { toast } = useToast();

  const { data: messages, isLoading, error } = useQuery({
    queryKey: [`/api/tribes/${tribeId}/chat`],
    refetchInterval: 5000, // Auto-refresh every 5 seconds
    retry: 3,
    retryDelay: 1000,
  });

  const { data: user } = useQuery({
    queryKey: ["/api/auth/user"],
  });

  const sendMessageMutation = useMutation({
    mutationFn: async (messageData: { message: string; messageType: string; replyToId?: string }) => {
      return apiRequest("POST", `/api/tribes/${tribeId}/chat`, messageData);
    },
    onSuccess: () => {
      setMessage("");
      setReplyingTo(null);
      queryClient.invalidateQueries({ queryKey: [`/api/tribes/${tribeId}/chat`] });
      toast({
        title: "Message sent!",
        description: "Your message has been shared with the tribe.",
      });
    },
    onError: () => {
      toast({
        title: "Failed to send message",
        description: "Please try again.",
        variant: "destructive",
      });
    },
  });

  const addReactionMutation = useMutation({
    mutationFn: async ({ messageId, emoji }: { messageId: string; emoji: string }) => {
      return apiRequest("POST", `/api/tribes/${tribeId}/chat/${messageId}/react`, { emoji });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [`/api/tribes/${tribeId}/chat`] });
    },
  });

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!message.trim()) return;
    
    sendMessageMutation.mutate({
      message: message.trim(),
      messageType: "text",
      replyToId: replyingTo || undefined,
    });
  };

  const handleFileUpload = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const fileMessage = `📎 Shared file: ${file.name}`;
    sendMessageMutation.mutate({
      message: fileMessage,
      messageType: "file",
      replyToId: replyingTo || undefined,
    });
  };

  const handleReaction = (messageId: string, emoji: string) => {
    addReactionMutation.mutate({ messageId, emoji });
  };

  const quickEmojis = ["👍", "❤️", "😂", "😮", "😢", "😡"];

  const handleSendRecommendation = (showTitle: string, platform: string, reason: string) => {
    sendMessageMutation.mutate({
      message: `📺 Recommended: ${showTitle} on ${platform} - ${reason}`,
      messageType: "recommendation"
    });
  };

  if (isLoading) {
    return (
      <Card className="h-96">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <MessageCircle size={20} />
            {tribeName} Chat
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="animate-pulse space-y-3">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="flex gap-3">
                <div className="w-8 h-8 bg-gray-200 rounded-full"></div>
                <div className="flex-1 space-y-2">
                  <div className="h-4 bg-gray-200 rounded w-1/4"></div>
                  <div className="h-3 bg-gray-200 rounded w-3/4"></div>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="h-96 flex flex-col">
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center gap-2 text-lg">
          <MessageCircle size={20} className="text-blue-600" />
          {tribeName} Chat
          <Badge variant="secondary" className="ml-auto">
            {Array.isArray(messages) ? messages.length : 0} messages
          </Badge>
        </CardTitle>
      </CardHeader>
      
      <CardContent className="flex-1 flex flex-col p-0">
        {/* Messages Area */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4 max-h-64">
          {!messages || !Array.isArray(messages) || messages.length === 0 ? (
            <div className="text-center text-gray-500 py-8">
              <MessageCircle size={48} className="mx-auto text-gray-300 mb-4" />
              <p>No messages yet. Start the conversation!</p>
            </div>
          ) : (
            (messages as any[]).map((msg: any, index: number) => (
              <div key={`${msg.id}-${index}`} className="flex gap-3">
                <Avatar className="w-8 h-8">
                  <AvatarImage src={msg.user?.profileImageUrl} />
                  <AvatarFallback className="text-xs">
                    {msg.user?.firstName?.[0] || msg.user?.email?.[0]?.toUpperCase() || '?'}
                  </AvatarFallback>
                </Avatar>
                <div className="flex-1 space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="font-medium text-sm">
                      {msg.user?.firstName || msg.user?.email?.split('@')[0] || 'User'}
                    </span>
                    <span className="text-xs text-gray-500">
                      {format(new Date(msg.createdAt), 'MMM dd, HH:mm')}
                    </span>
                    {msg.messageType === 'recommendation' && (
                      <Badge variant="secondary" className="text-xs">
                        <Star size={10} className="mr-1" />
                        Recommendation
                      </Badge>
                    )}
                  </div>
                  <div className="space-y-2">
                    {msg.replyToId && (
                      <div className="text-xs text-gray-500 border-l-2 border-gray-300 pl-2">
                        Replying to previous message
                      </div>
                    )}
                    <p className="text-sm bg-gray-100 rounded-lg px-3 py-2 inline-block max-w-xs">
                      {msg.message}
                    </p>
                    
                    {/* Message Actions */}
                    <div className="flex items-center gap-2 text-xs">
                      <div className="flex gap-1">
                        {quickEmojis.map(emoji => (
                          <button
                            key={emoji}
                            onClick={() => handleReaction(msg.id, emoji)}
                            className="hover:bg-gray-200 rounded p-1 transition-colors"
                            title={`React with ${emoji}`}
                          >
                            {emoji}
                          </button>
                        ))}
                      </div>
                      <button
                        onClick={() => setReplyingTo(msg.id)}
                        className="text-blue-600 hover:text-blue-800 font-medium"
                      >
                        Reply
                      </button>
                    </div>
                    
                    {/* Mock reactions display */}
                    {Math.random() > 0.7 && (
                      <div className="flex gap-1">
                        <span className="bg-blue-100 text-blue-800 px-2 py-1 rounded-full text-xs">
                          👍 2
                        </span>
                        <span className="bg-red-100 text-red-800 px-2 py-1 rounded-full text-xs">
                          ❤️ 1
                        </span>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Quick Recommendation Buttons */}
        <div className="px-4 py-2 border-t">
          <div className="flex gap-2 mb-3 overflow-x-auto">
            <Button
              size="sm"
              variant="outline"
              className="text-xs whitespace-nowrap"
              onClick={() => handleSendRecommendation("Stranger Things", "Netflix", "Amazing sci-fi series!")}
            >
              📺 Recommend Stranger Things
            </Button>
            <Button
              size="sm"
              variant="outline"
              className="text-xs whitespace-nowrap"
              onClick={() => handleSendRecommendation("The Mandalorian", "Disney+", "Best Star Wars content!")}
            >
              🚀 Recommend Mandalorian
            </Button>
          </div>
        </div>

        {/* Message Input */}
        <div className="p-4 border-t">
          {replyingTo && (
            <div className="mb-2 p-2 bg-blue-50 rounded-lg border-l-4 border-blue-500 text-sm">
              <span className="text-blue-600 font-medium">Replying to message</span>
              <button
                onClick={() => setReplyingTo(null)}
                className="ml-2 text-blue-400 hover:text-blue-600"
              >
                ✕
              </button>
            </div>
          )}
          
          <form onSubmit={handleSendMessage} className="space-y-2">
            <div className="flex gap-2">
              <Input
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder={replyingTo ? "Write your reply..." : "Share your thoughts about shows..."}
                className="flex-1"
                disabled={sendMessageMutation.isPending}
              />
              <Button
                type="button"
                size="sm"
                variant="outline"
                onClick={handleFileUpload}
                className="px-3"
                title="Share file"
              >
                <Paperclip size={16} />
              </Button>
              <Button 
                type="submit" 
                size="sm" 
                disabled={!message.trim() || sendMessageMutation.isPending}
                className="bg-blue-600 hover:bg-blue-700 px-3"
              >
                <Send size={16} />
              </Button>
            </div>
            
            {/* Enhanced Action Buttons */}
            <div className="flex gap-2 text-xs">
              <button
                type="button"
                onClick={() => setMessage(message + " @")}
                className="text-blue-600 hover:text-blue-800 flex items-center gap-1"
              >
                <AtSign size={12} />
                Mention
              </button>
              <button
                type="button"
                onClick={() => setShowEmojiPicker(!showEmojiPicker)}
                className="text-blue-600 hover:text-blue-800 flex items-center gap-1"
              >
                <Smile size={12} />
                Emoji
              </button>
            </div>
          </form>
          
          <input
            ref={fileInputRef}
            type="file"
            onChange={handleFileChange}
            className="hidden"
            accept="image/*,.pdf,.doc,.docx"
          />
        </div>
      </CardContent>
    </Card>
  );
}
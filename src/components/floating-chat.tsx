import { useState, useEffect, useRef } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "./ui/card";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
} from "./ui/form";
import { Input } from "./ui/input";
import { Button } from "./ui/button";
import { Badge } from "./ui/badge";
import { ScrollArea } from "./ui/scroll-area";
import { Avatar, AvatarFallback, AvatarImage } from "./ui/avatar";
import { useToast } from "../hooks/use-toast";
import { useAuth } from "../hooks/useAuth";
import { apiRequest } from "../lib/queryClient";
import { MessageCircle, Send, Minimize2, X, Users, Smile, Reply, Heart, ThumbsUp, Star, Sparkles, Film, Tv } from "lucide-react";
import { formatDistanceToNow } from "date-fns";

const messageSchema = z.object({
  message: z.string().min(1, "Message cannot be empty").max(500, "Message too long"),
});

type MessageForm = z.infer<typeof messageSchema>;

interface FloatingChatProps {
  tribeId: string;
  tribeName: string;
  isOpen: boolean;
  onClose: () => void;
  onMinimize: () => void;
  isMinimized: boolean;
}

export function FloatingChat({ 
  tribeId, 
  tribeName, 
  isOpen, 
  onClose, 
  onMinimize, 
  isMinimized 
}: FloatingChatProps) {
  const { toast } = useToast();
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);
  const [replyingTo, setReplyingTo] = useState<string | null>(null);
  const [showSuggestions, setShowSuggestions] = useState(false);
  
  // Fetch discover content for recommendations
  const { data: upcomingContent } = useQuery({
    queryKey: ["/api/upcoming-content"],
    enabled: isOpen,
  });

  const { data: recommendations } = useQuery({
    queryKey: ["/api/recommendations"],
    enabled: isOpen,
  });

  const quickEmojis = ["👍", "❤️", "😂", "😮", "😢", "😡"];
  
  // Dynamic content suggestions based on discover data
  const getContentSuggestions = () => {
    const baseSuggestions = [
      { icon: <Film className="h-4 w-4" />, text: "What should we watch tonight?", category: "movies" },
      { icon: <Tv className="h-4 w-4" />, text: "Anyone seen the latest episode?", category: "tv" },
      { icon: <Star className="h-4 w-4" />, text: "Rate this show 1-10", category: "rating" },
      { icon: <Sparkles className="h-4 w-4" />, text: "Recommend something new!", category: "recommendation" },
    ];

    // Add suggestions from upcoming content
    if (upcomingContent && Array.isArray(upcomingContent)) {
      const highlighted = upcomingContent.filter((content: any) => content.isHighlighted).slice(0, 2);
      highlighted.forEach((content: any) => {
        baseSuggestions.push({
          icon: <Star className="h-4 w-4" />,
          text: `Check out ${content.title} coming to ${content.platform}!`,
          category: "discover"
        });
      });
    }

    // Add suggestions from tribe recommendations
    if (recommendations && Array.isArray(recommendations)) {
      recommendations.slice(0, 2).forEach((rec: any) => {
        baseSuggestions.push({
          icon: <Heart className="h-4 w-4" />,
          text: `${rec.user?.firstName || 'Someone'} recommends: ${rec.contentTitle}`,
          category: "tribe-recommendation"
        });
      });
    }

    return baseSuggestions;
  };

  const contentSuggestions = getContentSuggestions();

  const form = useForm<MessageForm>({
    resolver: zodResolver(messageSchema),
    defaultValues: {
      message: "",
    },
  });

  // Fetch chat messages
  const { data: messages = [], isLoading } = useQuery({
    queryKey: [`/api/tribes/${tribeId}/chat`],
    enabled: isOpen,
    refetchInterval: 3000, // Refresh every 3 seconds
  });

  const sendMessageMutation = useMutation({
    mutationFn: async (data: MessageForm) => {
      const messageData = { 
        ...data, 
        messageType: "text",
        ...(replyingTo && { replyToId: replyingTo })
      };
      await apiRequest("POST", `/api/tribes/${tribeId}/chat`, messageData);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [`/api/tribes/${tribeId}/chat`] });
      form.reset();
      setReplyingTo(null);
      setShowEmojiPicker(false);
      setShowSuggestions(false);
      toast({
        title: "Message sent!",
        description: "Your message has been sent to the tribe.",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to send message",
        variant: "destructive",
      });
    },
  });

  const onSubmit = (data: MessageForm) => {
    sendMessageMutation.mutate(data);
  };

  const handleReaction = (messageId: string, emoji: string) => {
    // For now, show a toast notification
    // In a full implementation, this would save the reaction to the database
    toast({
      title: "Reaction added!",
      description: `You reacted with ${emoji}`,
    });
  };

  // Auto-scroll to bottom when new messages arrive
  useEffect(() => {
    if (messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages]);

  if (!isOpen) return null;

  return (
    <div className="fixed bottom-4 right-4 z-[9999]">
      <Card className={`w-80 shadow-2xl border-2 transition-all duration-300 ${isMinimized ? 'h-12' : 'h-96'}`}>
        <CardHeader className="p-3 bg-gradient-to-r from-blue-500 to-purple-600 text-white rounded-t-lg">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <MessageCircle className="h-4 w-4" />
              <CardTitle className="text-sm font-medium truncate">
                {tribeName} Chat
              </CardTitle>
              <Badge variant="secondary" className="text-xs bg-white/20 text-white">
                {Array.isArray(messages) ? messages.length : 0}
              </Badge>
            </div>
            <div className="flex items-center gap-1">
              <Button
                variant="ghost"
                size="sm"
                onClick={onMinimize}
                className="h-6 w-6 p-0 text-white hover:bg-white/20"
              >
                <Minimize2 className="h-3 w-3" />
              </Button>
              <Button
                variant="ghost"
                size="sm"
                onClick={onClose}
                className="h-6 w-6 p-0 text-white hover:bg-white/20"
              >
                <X className="h-3 w-3" />
              </Button>
            </div>
          </div>
        </CardHeader>

        {!isMinimized && (
          <CardContent className="p-0 flex flex-col h-80">
            {/* Messages Area */}
            <ScrollArea className="flex-1 p-3">
              {isLoading ? (
                <div className="flex items-center justify-center h-full">
                  <div className="animate-spin w-6 h-6 border-2 border-primary border-t-transparent rounded-full" />
                </div>
              ) : Array.isArray(messages) && messages.length > 0 ? (
                <div className="space-y-3">
                  {messages.map((message: any) => (
                    <div key={message.id} className="flex gap-2">
                      <Avatar className="w-6 h-6 flex-shrink-0">
                        <AvatarImage src={message.user?.profileImageUrl} />
                        <AvatarFallback className="text-xs">
                          {message.user?.firstName?.[0] || message.user?.email?.[0]?.toUpperCase() || '?'}
                        </AvatarFallback>
                      </Avatar>
                      <div className="flex-1 space-y-1">
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-medium">
                            {message.user?.firstName || message.user?.email?.split('@')[0] || "Unknown"}
                          </span>
                          <span className="text-xs text-muted-foreground">
                            {message.createdAt ? formatDistanceToNow(new Date(message.createdAt), { addSuffix: true }) : 'now'}
                          </span>
                        </div>
                        {message.replyToId && (
                          <div className="text-xs bg-muted/50 p-1 rounded border-l-2 border-primary/50">
                            Replying to previous message
                          </div>
                        )}
                        <div className="bg-muted rounded-lg p-2">
                          <p className="text-sm">{message.message}</p>
                          <div className="flex items-center gap-1 mt-1">
                            <Button
                              variant="ghost"
                              size="sm"
                              className="h-6 w-6 p-0"
                              onClick={() => setReplyingTo(message.id)}
                            >
                              <Reply className="h-3 w-3" />
                            </Button>
                            {quickEmojis.slice(0, 3).map((emoji) => (
                              <Button
                                key={emoji}
                                variant="ghost"
                                size="sm"
                                className="h-6 w-6 p-0 text-xs"
                                onClick={() => handleReaction(message.id, emoji)}
                              >
                                {emoji}
                              </Button>
                            ))}
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                  <div ref={messagesEndRef} />
                </div>
              ) : (
                <div className="flex items-center justify-center h-full text-center">
                  <div>
                    <Users className="h-8 w-8 text-muted-foreground mx-auto mb-2" />
                    <p className="text-sm text-muted-foreground">No messages yet</p>
                    <p className="text-xs text-muted-foreground">Start the conversation!</p>
                  </div>
                </div>
              )}
            </ScrollArea>

            {/* Message Input */}
            {/* Content Suggestions */}
            {showSuggestions && (
              <div className="p-2 border-t bg-muted/30">
                <div className="text-xs font-medium mb-1">Quick suggestions:</div>
                <div className="flex flex-wrap gap-1">
                  {contentSuggestions.map((suggestion, index) => (
                    <Button
                      key={index}
                      variant="outline"
                      size="sm"
                      className="h-6 text-xs"
                      onClick={() => {
                        form.setValue("message", suggestion.text);
                        setShowSuggestions(false);
                      }}
                    >
                      {suggestion.icon}
                      <span className="ml-1 truncate">{suggestion.text}</span>
                    </Button>
                  ))}
                </div>
              </div>
            )}

            {/* Reply indicator */}
            {replyingTo && (
              <div className="p-2 border-t bg-primary/10 flex items-center justify-between">
                <div className="flex items-center gap-2 text-xs">
                  <Reply className="h-3 w-3" />
                  <span>Replying to message</span>
                </div>
                <Button
                  variant="ghost"
                  size="sm"
                  className="h-5 w-5 p-0"
                  onClick={() => setReplyingTo(null)}
                >
                  <X className="h-3 w-3" />
                </Button>
              </div>
            )}

            {/* Quick emoji reactions */}
            {showEmojiPicker && (
              <div className="p-2 border-t bg-muted/30">
                <div className="flex gap-1">
                  {quickEmojis.map((emoji) => (
                    <Button
                      key={emoji}
                      variant="ghost"
                      size="sm"
                      className="h-8 w-8 p-0"
                      onClick={() => {
                        const currentMessage = form.getValues("message");
                        form.setValue("message", currentMessage + emoji);
                        setShowEmojiPicker(false);
                      }}
                    >
                      {emoji}
                    </Button>
                  ))}
                </div>
              </div>
            )}

            {/* Message input */}
            <div className="border-t p-3">
              <Form {...form}>
                <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-2">
                  <div className="flex gap-2">
                    <FormField
                      control={form.control}
                      name="message"
                      render={({ field }) => (
                        <FormItem className="flex-1">
                          <FormControl>
                            <Input
                              placeholder={replyingTo ? "Reply to message..." : "Type a message..."}
                              {...field}
                              className="text-sm"
                              disabled={sendMessageMutation.isPending}
                              onKeyDown={(e) => {
                                if (e.key === "Enter" && !e.shiftKey) {
                                  e.preventDefault();
                                  form.handleSubmit(onSubmit)();
                                }
                              }}
                            />
                          </FormControl>
                        </FormItem>
                      )}
                    />
                    <Button
                      type="submit"
                      size="sm"
                      disabled={sendMessageMutation.isPending}
                      className="px-3"
                    >
                      <Send className="h-4 w-4" />
                    </Button>
                  </div>
                  
                  {/* Action buttons */}
                  <div className="flex items-center gap-1">
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      className="h-6 px-2 text-xs"
                      onClick={() => setShowEmojiPicker(!showEmojiPicker)}
                    >
                      <Smile className="h-3 w-3 mr-1" />
                      Emoji
                    </Button>
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      className="h-6 px-2 text-xs"
                      onClick={() => setShowSuggestions(!showSuggestions)}
                    >
                      <Sparkles className="h-3 w-3 mr-1" />
                      Suggestions
                    </Button>
                  </div>
                </form>
              </Form>
            </div>
          </CardContent>
        )}
      </Card>
    </div>
  );
}
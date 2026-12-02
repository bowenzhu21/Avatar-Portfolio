"use client";

import { create } from "zustand";
import { defaultSpotifyTrackId } from "@/data/spotify";
import { derivePhoneScreen } from "@/utils/phone";
import type {
  CardType,
  ConversationMode,
  ConversationTurn,
  InteractionPhase,
  OrchestrationIntent,
  PhoneScreenState,
  PortfolioEntity,
  SubmittedUtterance,
  VoiceRouterInput,
  VoiceRouterOutput,
} from "@/types";

interface PortfolioState {
  activeRoute: string;
  activeCard: CardType;
  activeEntity: PortfolioEntity | null;
  activeSection: string | null;
  recentEntities: string[];
  followUpSuggestions: string[];
  conversationMode: ConversationMode;
  interactionPhase: InteractionPhase;
  lastIntent: OrchestrationIntent | null;
  partialTranscript: string;
  latestUserUtterance: string;
  latestSpokenResponse: string;
  pendingUtterance: SubmittedUtterance | null;
  conversationHistory: ConversationTurn[];
  phoneScreen: PhoneScreenState;
  latestRouterPayload: VoiceRouterInput | null;
  latestRouterResponse: VoiceRouterOutput | null;
  selectedSpotifyTrackId: string;
  isSpotifyPaused: boolean;
  isCardOpen: boolean;
  portfolioVolume: number;
  isPortfolioMuted: boolean;
  lastAudibleVolume: number;
  reduceMotion: boolean;
  spotifyCurrentTime: number;
  spotifyDuration: number;
  isSpotifyPlaying: boolean;
  spotifyPlayRequest: number;
  spotifySeekRequest: { id: number; trackId: string; time: number } | null;
  setActiveRoute: (route: string) => void;
  setActiveEntity: (entity: PortfolioEntity | null) => void;
  setActiveCard: (card: CardType) => void;
  setActiveSection: (section: string | null) => void;
  pushRecentEntity: (entityId: string) => void;
  setFollowUpSuggestions: (suggestions: string[]) => void;
  setLastIntent: (intent: OrchestrationIntent | null) => void;
  setConversationMode: (mode: ConversationMode) => void;
  setInteractionPhase: (phase: InteractionPhase) => void;
  beginListeningCycle: () => void;
  setPartialTranscript: (partialTranscript: string) => void;
  submitUtterance: (text: string, source?: SubmittedUtterance["source"]) => SubmittedUtterance | null;
  acknowledgePendingUtterance: (utteranceId: string) => void;
  setLatestSpokenResponse: (responseText: string) => void;
  clearTurnCaption: () => void;
  setPhoneScreen: (screen: PhoneScreenState) => void;
  syncPhoneScreenFromRoute: (route: string, entity: PortfolioEntity | null, card?: CardType) => void;
  setLatestRouterPayload: (payload: VoiceRouterInput | null) => void;
  setLatestRouterResponse: (payload: VoiceRouterOutput | null) => void;
  setSelectedSpotifyTrackId: (trackId: string) => void;
  setSpotifyPaused: (isPaused: boolean) => void;
  toggleSpotifyPaused: () => void;
  toggleCard: () => void;
  openCard: () => void;
  setPortfolioVolume: (volume: number) => void;
  setPortfolioMuted: (muted: boolean) => void;
  setReduceMotion: (reduceMotion: boolean) => void;
  updateSpotifyPlayback: (playback: { currentTime: number; duration: number; playing: boolean; trackId?: string }) => void;
  playSpotify: () => void;
  seekSpotify: (time: number) => void;
}

let utteranceCounter = 0;
const DEFAULT_PORTFOLIO_VOLUME = 0.4;

function createTurnId(prefix: string) {
  utteranceCounter += 1;
  return `${prefix}-${utteranceCounter}`;
}

function clampVolume(volume: number) {
  if (!Number.isFinite(volume)) {
    return DEFAULT_PORTFOLIO_VOLUME;
  }

  return Math.max(0, Math.min(1, volume));
}

export const usePortfolioStore = create<PortfolioState>((set, get) => ({
  activeRoute: "/",
  activeCard: "overview",
  activeEntity: null,
  activeSection: null,
  recentEntities: [],
  followUpSuggestions: [],
  conversationMode: "default",
  interactionPhase: "idle",
  lastIntent: null,
  partialTranscript: "",
  latestUserUtterance: "",
  latestSpokenResponse: "",
  pendingUtterance: null,
  conversationHistory: [],
  phoneScreen: derivePhoneScreen({ route: "/" }),
  latestRouterPayload: null,
  latestRouterResponse: null,
  selectedSpotifyTrackId: defaultSpotifyTrackId,
  isSpotifyPaused: false,
  isCardOpen: true,
  portfolioVolume: DEFAULT_PORTFOLIO_VOLUME,
  isPortfolioMuted: false,
  lastAudibleVolume: DEFAULT_PORTFOLIO_VOLUME,
  reduceMotion: false,
  spotifyCurrentTime: 0,
  spotifyDuration: 0,
  isSpotifyPlaying: false,
  spotifyPlayRequest: 0,
  spotifySeekRequest: null,
  setActiveRoute: (route) => set({ activeRoute: route }),
  setActiveEntity: (entity) => set({ activeEntity: entity }),
  setActiveCard: (card) =>
    set((state) => ({
      activeCard: card,
      phoneScreen: {
        ...state.phoneScreen,
        card,
      },
    })),
  setActiveSection: (section) => set({ activeSection: section }),
  pushRecentEntity: (entityId) =>
    set((state) => ({
      recentEntities: [entityId, ...state.recentEntities.filter((item) => item !== entityId)].slice(
        0,
        5,
      ),
    })),
  setFollowUpSuggestions: (followUpSuggestions) => set({ followUpSuggestions }),
  setLastIntent: (lastIntent) => set({ lastIntent }),
  setConversationMode: (conversationMode) => set({ conversationMode }),
  setInteractionPhase: (interactionPhase) => set({ interactionPhase }),
  beginListeningCycle: () =>
    set({
      partialTranscript: "",
      latestUserUtterance: "",
      pendingUtterance: null,
      interactionPhase: "listening",
    }),
  setPartialTranscript: (partialTranscript) => set({ partialTranscript }),
  submitUtterance: (text, source = "voice") => {
    const trimmed = text.trim();
    if (!trimmed) {
      return null;
    }

    const pendingUtterance = {
      id: createTurnId("utterance"),
      text: trimmed,
      source,
    };

    set((state) => ({
      pendingUtterance,
      partialTranscript: "",
      latestUserUtterance: trimmed,
      latestSpokenResponse: "",
      interactionPhase: "thinking",
      conversationHistory: [
        ...state.conversationHistory,
        {
          id: createTurnId("user"),
          role: "user" as const,
          text: trimmed,
          timestamp: Date.now(),
        },
      ].slice(-12),
    }));

    return pendingUtterance;
  },
  acknowledgePendingUtterance: (utteranceId) =>
    set((state) => ({
      pendingUtterance:
        state.pendingUtterance?.id === utteranceId ? null : state.pendingUtterance,
    })),
  setLatestSpokenResponse: (latestSpokenResponse) =>
    set((state) => ({
      latestSpokenResponse,
      conversationHistory: latestSpokenResponse
        ? [
            ...state.conversationHistory,
            {
              id: createTurnId("assistant"),
              role: "assistant" as const,
              text: latestSpokenResponse,
              timestamp: Date.now(),
            },
          ].slice(-12)
        : state.conversationHistory,
    })),
  clearTurnCaption: () =>
    set({
      partialTranscript: "",
      latestUserUtterance: "",
    }),
  setPhoneScreen: (phoneScreen) => set({ phoneScreen }),
  syncPhoneScreenFromRoute: (route, entity, card = get().activeCard) =>
    set({
      phoneScreen: derivePhoneScreen({
        route,
        entity,
        card,
      }),
    }),
  setLatestRouterPayload: (latestRouterPayload) => set({ latestRouterPayload }),
  setLatestRouterResponse: (latestRouterResponse) => set({ latestRouterResponse }),
  setSelectedSpotifyTrackId: (selectedSpotifyTrackId) =>
    set((state) => ({
      selectedSpotifyTrackId,
      isSpotifyPaused: false,
      spotifyPlayRequest: state.spotifyPlayRequest + 1,
      ...(selectedSpotifyTrackId === state.selectedSpotifyTrackId
        ? {}
        : { spotifyCurrentTime: 0, spotifyDuration: 0, isSpotifyPlaying: false, spotifySeekRequest: null }),
    })),
  setSpotifyPaused: (isSpotifyPaused) => set({ isSpotifyPaused }),
  toggleSpotifyPaused: () =>
    set((state) => ({ isSpotifyPaused: !state.isSpotifyPaused })),
  toggleCard: () => set((state) => ({ isCardOpen: !state.isCardOpen })),
  openCard: () => set({ isCardOpen: true }),
  setPortfolioVolume: (volume) => {
    const portfolioVolume = clampVolume(volume);
    set((state) => ({
      portfolioVolume,
      isPortfolioMuted: portfolioVolume === 0,
      lastAudibleVolume: portfolioVolume > 0 ? portfolioVolume : state.lastAudibleVolume,
    }));
  },
  setPortfolioMuted: (isPortfolioMuted) =>
    set((state) => ({
      isPortfolioMuted,
      portfolioVolume: isPortfolioMuted ? 0 : state.lastAudibleVolume,
      lastAudibleVolume: state.portfolioVolume > 0 ? state.portfolioVolume : state.lastAudibleVolume,
    })),
  setReduceMotion: (reduceMotion) => set({ reduceMotion }),
  updateSpotifyPlayback: ({ currentTime, duration, playing, trackId }) => {
    if (trackId && trackId !== get().selectedSpotifyTrackId) return;
    set({
      spotifyCurrentTime: Number.isFinite(currentTime) ? Math.max(0, currentTime) : 0,
      spotifyDuration: Number.isFinite(duration) ? Math.max(0, duration) : 0,
      isSpotifyPlaying: playing,
    });
  },
  playSpotify: () =>
    set((state) => ({ isSpotifyPaused: false, spotifyPlayRequest: state.spotifyPlayRequest + 1 })),
  seekSpotify: (time) => {
    const state = get();
    if (!Number.isFinite(time) || state.spotifyDuration <= 0) return;
    set({
      spotifySeekRequest: {
        id: (state.spotifySeekRequest?.id ?? 0) + 1,
        trackId: state.selectedSpotifyTrackId,
        time: Math.max(0, Math.min(time, state.spotifyDuration)),
      },
    });
  },
}));

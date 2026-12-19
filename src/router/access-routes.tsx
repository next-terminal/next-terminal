import {lazy} from 'react';
import type {RouteObject} from 'react-router-dom';
import AccessPage from "@/pages/access/AccessPage";
import TerminalPage from "@/pages/access/TerminalPage";
import GuacamolePage from "@/pages/access/GuacamolePage";

const TerminalPlayback = lazy(() => import("@/pages/access/TerminalPlayback"));
const TerminalMonitor = lazy(() => import("@/pages/access/TerminalMonitor"));
const GuacdPlayback = lazy(() => import("@/pages/access/GuacdPlayback"));
const GuacdMonitor = lazy(() => import("@/pages/access/GuacdMonitor"));
const VideoPlayback = lazy(() => import("@/pages/access/VideoPlayback"));
const StandaloneAssetAccessPage = lazy(() => import("@/pages/access/StandaloneAssetAccessPage"));
const BrowserPage = lazy(() => import("@/pages/access/BrowserPage"));

export const accessRoutes: RouteObject[] = [
    {path: "/access", element: <AccessPage/>},
    {path: "/terminal-playback", element: <TerminalPlayback/>},
    {path: "/terminal-monitor", element: <TerminalMonitor/>},
    {path: "/graphics-playback", element: <GuacdPlayback/>},
    {path: "/graphics-monitor", element: <GuacdMonitor/>},
    {path: "/video-playback", element: <VideoPlayback/>},
    {path: "/terminal", element: <TerminalPage/>},
    {path: "/standalone-access", element: <StandaloneAssetAccessPage/>},
    {path: "/graphics", element: <GuacamolePage/>},
    {path: "/browser", element: <BrowserPage/>},
];

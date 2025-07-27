'use client';

import { useState, useRef, useEffect } from 'react';

interface YouTubePlayerProps {
  videoId: string;
  startTime: number;
  endTime: number;
  timeDisplay: string;
}

export default function YouTubePlayer({ 
  videoId, 
  startTime, 
  endTime,
  timeDisplay
}: YouTubePlayerProps) {
  const [isLoading, setIsLoading] = useState(true);
  const [hasError, setHasError] = useState(false);
  const [isTimeout, setIsTimeout] = useState(false);
  const [retryCount, setRetryCount] = useState(0);
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const timeoutRef = useRef<NodeJS.Timeout>();

  const embedUrl = `https://www.youtube.com/embed/${videoId}?start=${startTime}&end=${endTime}&autoplay=1&rel=0&key=${Date.now()}`;

  const handleLoad = () => {
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
    }
    setIsLoading(false);
    setIsTimeout(false);
  };

  const handleError = () => {
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
    }
    setIsLoading(false);
    setHasError(true);
  };

  const handleRetry = () => {
    setIsLoading(true);
    setHasError(false);
    setIsTimeout(false);
    setRetryCount(prev => prev + 1);
    
    // 设置10秒超时
    timeoutRef.current = setTimeout(() => {
      setIsLoading(false);
      setIsTimeout(true);
    }, 10000);
  };

  useEffect(() => {
    // 初始加载设置超时
    timeoutRef.current = setTimeout(() => {
      if (isLoading) {
        setIsLoading(false);
        setIsTimeout(true);
      }
    }, 10000);

    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
    };
  }, [retryCount]);

  useEffect(() => {
    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
    };
  }, []);

  if (hasError || isTimeout) {
    const isTimeoutError = isTimeout && !hasError;
    
    return (
      <div className="relative w-full max-w-2xl mx-auto">
        <div className="bg-gradient-to-br from-red-50 to-orange-50 border-2 border-dashed border-red-200 rounded-xl p-8 text-center shadow-lg">
          <div className="mb-6">
            {/* Error Icon with Animation */}
            <div className="relative mx-auto w-16 h-16 mb-4">
              <div className="absolute inset-0 bg-red-100 rounded-full animate-pulse"></div>
              <div className="relative flex items-center justify-center w-full h-full">
                {isTimeoutError ? (
                  <svg className="w-8 h-8 text-yellow-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                ) : (
                  <svg className="w-8 h-8 text-red-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" />
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                )}
              </div>
            </div>

            <h3 className="text-lg font-semibold text-gray-800 mb-2">
              {isTimeoutError ? '视频加载超时' : '视频无法加载'}
            </h3>
            <p className="text-sm text-gray-600 mb-1">
              {isTimeoutError 
                ? 'YouTube视频加载时间过长，可能网络连接较慢' 
                : '可能由于网络限制无法访问YouTube视频'
              }
            </p>
            
            {/* Retry Count Display */}
            {retryCount > 0 && (
              <p className="text-xs text-gray-500 mb-2">
                已重试 {retryCount} 次
              </p>
            )}
            
            {/* Time Display in Error State */}
            <div className="inline-flex items-center gap-2 bg-white/70 backdrop-blur-sm px-3 py-2 rounded-full mt-3 mb-4">
              <svg className="w-4 h-4 text-orange-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <circle cx="12" cy="12" r="10"/>
                <polyline points="12,6 12,12 16,14"/>
              </svg>
              <span className="text-sm font-medium text-gray-700">相关时间段</span>
              <span className="text-sm font-mono font-bold text-orange-600">{timeDisplay}</span>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="space-y-3">
            <div className="flex gap-3 justify-center">
              <button 
                onClick={handleRetry}
                className="inline-flex items-center px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-all duration-200 shadow-md hover:shadow-lg transform hover:-translate-y-0.5"
              >
                <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                </svg>
                重新加载
              </button>
              
              <a 
                href={`https://www.youtube.com/watch?v=${videoId}&t=${startTime}s`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center px-4 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600 transition-all duration-200 shadow-md hover:shadow-lg transform hover:-translate-y-0.5"
              >
                <svg className="w-4 h-4 mr-2" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z"/>
                </svg>
                打开YouTube
                <svg className="w-3 h-3 ml-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                </svg>
              </a>
            </div>
            
            <div className="text-xs text-gray-500 space-y-1">
              <p>💡 <strong>解决方案：</strong></p>
              <ul className="text-left inline-block">
                <li>• 检查网络连接是否正常</li>
                <li>• 尝试刷新页面或切换网络</li>
                <li>• 使用VPN或科学上网工具</li>
                <li>• 点击"打开YouTube"在新窗口观看</li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="relative w-full max-w-2xl mx-auto">
      {/* Video Container with Enhanced Styling */}
      <div className="relative bg-gradient-to-br from-gray-900 to-gray-800 rounded-xl overflow-hidden shadow-2xl border border-gray-200">
        <div className="relative" style={{ paddingBottom: '56.25%' /* 16:9 aspect ratio */ }}>
          
          {/* Loading State */}
          {isLoading && (
            <div className="absolute inset-0 bg-gradient-to-br from-gray-100 to-gray-50 flex items-center justify-center z-10">
              <div className="text-center">
                <div className="relative">
                  <div className="inline-block animate-spin rounded-full h-10 w-10 border-4 border-blue-200 border-t-blue-600 mb-3"></div>
                  <div className="absolute inset-0 flex items-center justify-center">
                    <svg className="w-4 h-4 text-blue-600" fill="currentColor" viewBox="0 0 24 24">
                      <path d="M8 5v14l11-7z"/>
                    </svg>
                  </div>
                </div>
                <p className="text-sm text-gray-600 font-medium">正在加载视频片段...</p>
                <p className="text-xs text-gray-400 mt-1">YouTube视频加载中</p>
              </div>
            </div>
          )}

          {/* Video Player */}
          <iframe
            ref={iframeRef}
            key={`${videoId}-${retryCount}`}
            src={embedUrl}
            title="YouTube video player"
            frameBorder="0"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
            allowFullScreen
            className="absolute top-0 left-0 w-full h-full transition-opacity duration-300"
            onLoad={handleLoad}
            onError={handleError}
            style={{ opacity: isLoading ? 0 : 1 }}
          />
          
          {/* Video Overlay Gradient */}
          {!isLoading && (
            <div className="absolute inset-0 bg-gradient-to-t from-black/10 via-transparent to-transparent pointer-events-none"></div>
          )}
        </div>

        {/* Video Info Bar */}
        <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/80 to-transparent p-3 text-white opacity-90">
          <div className="flex items-center justify-between text-xs">
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 bg-red-500 rounded-full animate-pulse"></div>
              <span className="font-medium">CS336 课程视频</span>
            </div>
            <div className="flex items-center gap-1 bg-black/30 rounded-full px-2 py-1">
              <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <circle cx="12" cy="12" r="10"/>
                <polyline points="12,6 12,12 16,14"/>
              </svg>
              <span className="font-mono">{timeDisplay}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Video Controls Hint */}
      <div className="mt-3 text-center">
        <p className="text-xs text-gray-500">
          视频将自动播放指定时间段 · 可点击全屏观看
        </p>
      </div>
    </div>
  );
}
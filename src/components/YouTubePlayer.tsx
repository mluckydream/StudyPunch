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
  const timeoutRef = useRef<NodeJS.Timeout | null>(null);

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
      <div className="relative w-full mx-auto">
        <div className="bg-gradient-to-br from-red-50/80 to-orange-50/80 backdrop-blur-sm border border-red-200/60 rounded-lg p-3 sm:p-4 text-center shadow-sm">
          <div className="mb-3 sm:mb-4">
            {/* Compact Error Icon */}
            <div className="relative mx-auto w-8 h-8 sm:w-10 sm:h-10 mb-2 sm:mb-3">
              <div className="absolute inset-0 bg-red-100/80 rounded-full animate-pulse"></div>
              <div className="relative flex items-center justify-center w-full h-full">
                {isTimeoutError ? (
                  <svg className="w-4 h-4 sm:w-5 sm:h-5 text-amber-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                ) : (
                  <svg className="w-4 h-4 sm:w-5 sm:h-5 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" />
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                )}
              </div>
            </div>

            <h3 className="text-sm sm:text-base font-bold text-gray-800 mb-1 sm:mb-2 tracking-tight">
              {isTimeoutError ? '视频加载超时' : '视频无法加载'}
            </h3>
            <p className="text-xs text-gray-600 mb-2 px-1 leading-relaxed">
              {isTimeoutError 
                ? '网络较慢，请稍后重试' 
                : '网络限制，请尝试源站观看'
              }
            </p>
            
            {/* Compact Time Display */}
            <div className="inline-flex items-center gap-1 bg-white/80 backdrop-blur-sm px-2 py-1 rounded-full mb-2 sm:mb-3 shadow-sm border border-orange-200/50">
              <svg className="w-3 h-3 text-orange-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <circle cx="12" cy="12" r="10"/>
                <polyline points="12,6 12,12 16,14"/>
              </svg>
              <span className="text-xs font-mono font-bold text-orange-700">{timeDisplay}</span>
            </div>

            {/* Retry Count - Compact */}
            {retryCount > 0 && (
              <p className="text-xs text-gray-500 mb-2">
                重试 {retryCount} 次
              </p>
            )}
          </div>

          {/* Compact Action Buttons */}
          <div className="space-y-2">
            <div className="flex flex-col sm:flex-row gap-2 justify-center">
              <button 
                onClick={handleRetry}
                className="inline-flex items-center justify-center px-3 py-1.5 bg-gradient-to-r from-blue-500 to-blue-600 text-white rounded-md hover:from-blue-600 hover:to-blue-700 transition-all duration-200 shadow-sm hover:shadow-md text-xs sm:text-sm font-medium"
              >
                <svg className="w-3 h-3 sm:w-4 sm:h-4 mr-1.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                </svg>
                重新加载
              </button>
              
              <a 
                href={`https://www.youtube.com/watch?v=${videoId}&t=${startTime}s`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center px-3 py-1.5 bg-gradient-to-r from-red-500 to-red-600 text-white rounded-md hover:from-red-600 hover:to-red-700 transition-all duration-200 shadow-sm hover:shadow-md text-xs sm:text-sm font-medium"
              >
                <svg className="w-3 h-3 sm:w-4 sm:h-4 mr-1.5" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z"/>
                </svg>
                源站观看
                <svg className="w-2.5 h-2.5 sm:w-3 sm:h-3 ml-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                </svg>
              </a>
            </div>
            
            {/* Simplified tip - mobile hidden details */}
            <div className="text-xs text-gray-500">
              <p className="hidden sm:block">💡 建议：检查网络连接或使用源站链接观看</p>
              <p className="sm:hidden">💡 尝试源站观看</p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="relative w-full">
      {/* Video Container with Enhanced Styling */}
      <div className="relative bg-gradient-to-br from-gray-900 to-gray-800 rounded-lg overflow-hidden shadow-lg border border-gray-200">
        <div className="relative" style={{ paddingBottom: '56.25%' /* 16:9 aspect ratio */ }}>
          
          {/* Loading State */}
          {isLoading && (
            <div className="absolute inset-0 bg-gradient-to-br from-gray-100 to-gray-50 flex items-center justify-center z-10">
              <div className="text-center">
                <div className="relative">
                  <div className="inline-block animate-spin rounded-full h-8 w-8 sm:h-10 sm:w-10 border-4 border-blue-200 border-t-blue-600 mb-2 sm:mb-3"></div>
                  <div className="absolute inset-0 flex items-center justify-center">
                    <svg className="w-3 h-3 sm:w-4 sm:h-4 text-blue-600" fill="currentColor" viewBox="0 0 24 24">
                      <path d="M8 5v14l11-7z"/>
                    </svg>
                  </div>
                </div>
                <p className="text-xs sm:text-sm text-gray-600 font-medium">正在加载视频...</p>
                <p className="text-xs text-gray-400 mt-1 hidden sm:block">YouTube视频加载中</p>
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
        <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/80 to-transparent p-2 sm:p-3 text-white opacity-90">
          <div className="flex items-center justify-between text-xs">
            <div className="flex items-center gap-1 sm:gap-2">
              <div className="w-1.5 h-1.5 sm:w-2 sm:h-2 bg-red-500 rounded-full animate-pulse"></div>
              <span className="font-medium text-xs sm:text-sm">CS336 课程</span>
            </div>
            <div className="flex items-center gap-1 bg-black/30 rounded-full px-1.5 sm:px-2 py-0.5 sm:py-1">
              <svg className="w-2.5 h-2.5 sm:w-3 sm:h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <circle cx="12" cy="12" r="10"/>
                <polyline points="12,6 12,12 16,14"/>
              </svg>
              <span className="font-mono text-xs">{timeDisplay}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Video Controls Hint - Only show when video is loaded */}
      {!isLoading && (
        <div className="mt-2 sm:mt-3 text-center">
          <p className="text-xs text-gray-500">
            <span className="hidden sm:inline">视频将自动播放指定时间段 · 可点击全屏观看</span>
            <span className="sm:hidden">点击全屏观看</span>
          </p>
        </div>
      )}
    </div>
  );
}
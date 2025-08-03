'use client';

import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';

interface QuizAttempt {
  id: number;
  score: number;
  submitted_at: string;
}

interface QuizHistoryPageProps {
  quiz: {
    id: number;
    title: string;
    description: string | null;
    course_id: number;
  };
  attempts: QuizAttempt[];
  courseName: string;
  totalQuestions: number;
}

export default function QuizHistoryPage({ 
  quiz, 
  attempts, 
  courseName, 
  totalQuestions 
}: QuizHistoryPageProps) {
  const router = useRouter();

  const handleViewResult = (attemptId: number) => {
    router.push(`/quiz/${quiz.id}/attempt/${attemptId}/result`);
  };

  const handleBackToCourse = () => {
    router.push(`/courses/${quiz.course_id}`);
  };

  const handleRetakeQuiz = () => {
    router.push(`/quiz/${quiz.id}`);
  };

  return (
    <div className="min-h-screen bg-slate-50 py-6 sm:py-12 font-sans antialiased">
      <div className="max-w-4xl mx-auto px-4 sm:px-6">
        <div className="bg-white rounded-xl shadow-xl border border-slate-200/60 overflow-hidden">
          
          {/* Header */}
          <div className="relative bg-gradient-to-br from-violet-900 via-blue-900 to-indigo-900 overflow-hidden">
            <div className="absolute inset-0 bg-gradient-to-br from-violet-600/10 via-blue-600/5 to-indigo-600/10"></div>
            
            <div className="relative px-4 sm:px-6 lg:px-8 py-4 sm:py-6">
              <div className="flex items-start space-x-3 sm:space-x-4 mb-4">
                <div className="flex-shrink-0 w-14 h-14 sm:w-16 sm:h-16 bg-gradient-to-br from-white/20 to-white/5 backdrop-blur-xl rounded-3xl shadow-2xl flex items-center justify-center border border-white/20">
                  <div className="w-8 h-8 sm:w-9 sm:h-9 bg-gradient-to-br from-violet-400 to-blue-500 rounded-2xl flex items-center justify-center shadow-lg">
                    <svg className="w-4 h-4 sm:w-5 sm:h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                    </svg>
                  </div>
                </div>
                <div className="min-w-0 flex-1">
                  <h1 className="text-2xl sm:text-3xl lg:text-4xl font-black bg-gradient-to-r from-white via-violet-100 to-blue-100 bg-clip-text text-transparent tracking-tight mb-2 leading-tight">
                    测验历史记录
                  </h1>
                  <div className="border-t border-white/10 pt-3 sm:pt-4">
                    <h2 className="text-lg sm:text-xl font-bold text-white mb-1">
                      {quiz.title}
                    </h2>
                    <div className="flex items-center gap-2 text-white/80">
                      <span className="text-sm font-medium">{courseName}</span>
                      <span className="text-white/60">•</span>
                      <span className="text-sm">{attempts.length} 次尝试</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="p-4 sm:p-6">
            
            {/* Attempts List */}
            {attempts.length > 0 ? (
              <div className="space-y-4">
                {attempts.map((attempt, index) => {
                  const accuracyPercentage = Math.round((attempt.score / totalQuestions) * 100);
                  const attemptNumber = attempts.length - index; // Show most recent first
                  
                  return (
                    <div 
                      key={attempt.id}
                      className="bg-slate-50/50 border border-slate-200 rounded-lg p-4 hover:shadow-md hover:bg-white transition-all duration-300"
                    >
                      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                        <div className="flex-1">
                          <div className="flex items-center gap-3 mb-2">
                            <div className="flex items-center justify-center w-8 h-8 bg-blue-100 rounded-lg">
                              <span className="text-sm font-bold text-blue-700">#{attemptNumber}</span>
                            </div>
                            <div>
                              <h3 className="font-semibold text-slate-900">
                                第 {attemptNumber} 次尝试
                              </h3>
                              <p className="text-sm text-slate-600">
                                {new Date(attempt.submitted_at).toLocaleString('zh-CN', {
                                  year: 'numeric',
                                  month: 'short',
                                  day: 'numeric',
                                  hour: '2-digit',
                                  minute: '2-digit'
                                })}
                              </p>
                            </div>
                          </div>
                          
                          <div className="flex items-center gap-4">
                            <div className="flex items-center gap-2">
                              <span className="text-lg font-bold text-slate-900">
                                {attempt.score}/{totalQuestions}
                              </span>
                              <span className="text-sm text-slate-500">题正确</span>
                            </div>
                            <div className={`px-2 py-1 rounded-full text-xs font-medium ${
                              accuracyPercentage >= 80 
                                ? 'bg-emerald-100 text-emerald-800' 
                                : accuracyPercentage >= 60 
                                  ? 'bg-amber-100 text-amber-800'
                                  : 'bg-red-100 text-red-800'
                            }`}>
                              {accuracyPercentage}% 正确率
                            </div>
                          </div>
                        </div>
                        
                        <Button 
                          onClick={() => handleViewResult(attempt.id)}
                          variant="outline"
                          size="sm"
                          className="flex-shrink-0"
                        >
                          <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                          </svg>
                          查看详情
                        </Button>
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="text-center py-12">
                <div className="w-16 h-16 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <svg className="w-8 h-8 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                  </svg>
                </div>
                <h3 className="text-lg font-semibold text-slate-900 mb-2">暂无测验记录</h3>
                <p className="text-slate-600 mb-6">您还没有完成过这个测验</p>
                <Button 
                  onClick={handleRetakeQuiz}
                  className="bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800"
                >
                  开始测验
                </Button>
              </div>
            )}

            {/* Action Buttons */}
            <div className="mt-8 pt-6 border-t border-slate-200">
              <div className="flex flex-col sm:flex-row justify-center gap-3 sm:gap-4">
                <Button 
                  onClick={handleBackToCourse} 
                  variant="outline" 
                  className="text-sm sm:text-base px-6 py-2.5 font-semibold"
                >
                  <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                  </svg>
                  返回课程页面
                </Button>
                {attempts.length > 0 && (
                  <Button 
                    onClick={handleRetakeQuiz} 
                    className="text-sm sm:text-base px-6 py-2.5 font-semibold bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800"
                  >
                    <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                    </svg>
                    重新测验
                  </Button>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import QuizResultPage from './QuizResultPage';

interface QuizResultWrapperProps {
  quiz: any;
  questions: any[];
  courseName: string;
  attempt: any;
  userAnswers: string[];
  quizId: number;
  isFirstView?: boolean;
}

export default function QuizResultWrapper(props: QuizResultWrapperProps) {
  const [finalProps, setFinalProps] = useState(props);
  const router = useRouter();

  useEffect(() => {
    console.log('QuizResultWrapper props:', {
      hasUserAnswers: props.userAnswers && props.userAnswers.length > 0,
      hasAttempt: !!props.attempt,
      quizId: props.quizId
    });
    
    // 如果数据库数据不完整，尝试从本地存储恢复
    if (!props.userAnswers || props.userAnswers.length === 0 || !props.attempt) {
      console.log('Database data incomplete, checking localStorage...');
      
      try {
        const cached = localStorage.getItem(`quiz_result_${props.quizId}`);
        if (cached) {
          const cachedResult = JSON.parse(cached);
          console.log('Found cached quiz result:', cachedResult);
          
          if (cachedResult.selectedAnswers && cachedResult.selectedAnswers.length > 0) {
            // 使用缓存数据，创建虚拟attempt对象如果不存在
            const updatedAttempt = props.attempt ? {
              ...props.attempt,
              score: cachedResult.score,
              user_answers: cachedResult.selectedAnswers,
              created_at: cachedResult.completedAt
            } : {
              id: 0,
              score: cachedResult.score,
              user_answers: cachedResult.selectedAnswers,
              created_at: cachedResult.completedAt
            };
            
            setFinalProps({
              ...props,
              attempt: updatedAttempt,
              userAnswers: cachedResult.selectedAnswers,
              isFirstView: props.isFirstView
            });
            
            console.log('Using cached data for quiz result');
            return;
          }
        }
      } catch (error) {
        console.warn('Failed to read from localStorage:', error);
      }
    }
    
    console.log('Using database data for quiz result');
  }, [props]);

  return <QuizResultPage {...finalProps} />;
}
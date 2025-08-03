import { notFound, redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import { getQuizQuestions } from '@/app/courses/actions';
import QuizResultWrapper from '@/components/QuizResultWrapper';

export const dynamic = 'force-dynamic';

export default async function QuizResult({
  params,
  searchParams,
}: {
  params: Promise<{ quizId: string }>;
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  const resolvedParams = await params;
  const resolvedSearchParams = await searchParams;
  const quizId = parseInt(resolvedParams.quizId, 10);
  const isFirstView = resolvedSearchParams?.firstView === 'true';
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();
  
  if (!user) {
    redirect('/auth');
  }

  // Get quiz data
  const { data: quiz, error: quizError } = await supabase
    .from('quizzes')
    .select(`
      *,
      courses!inner(name)
    `)
    .eq('id', quizId)
    .single();

  if (quizError || !quiz) {
    notFound();
  }

  // Check if user has access to this quiz
  const { data: membership } = await supabase
    .from('course_members')
    .select('id')
    .eq('course_id', quiz.course_id)
    .eq('user_id', user.id)
    .single();

  if (!membership) {
    notFound();
  }

  // Get the latest quiz attempt
  const { data: latestAttempt, error: attemptError } = await supabase
    .from('quiz_attempts')
    .select('*')
    .eq('quiz_id', quizId)
    .eq('user_id', user.id)
    .order('created_at', { ascending: false })
    .limit(1)
    .single();

  // 如果没有找到数据库记录，不重定向，让前端缓存处理
  // if (attemptError || !latestAttempt) {
  //   redirect(`/quiz/${quizId}`);
  // }

  // Load quiz questions
  let questions = null;
  if (quiz.file_path) {
    console.log('Loading quiz questions from file_path:', quiz.file_path);
    questions = await getQuizQuestions(quiz.file_path);
  } else {
    console.log('Quiz file_path is null or undefined:', quiz.file_path);
  }

  if (!questions) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-gray-900 mb-4">Quiz Not Available</h1>
          <p className="text-gray-600">Sorry, this quiz is currently unavailable.</p>
        </div>
      </div>
    );
  }

  // 传递数据库数据（可能为空）和quiz ID，让前端组件处理缓存逻辑
  const userAnswers: string[] = []; // 数据库没有user_answers字段，前端从缓存读取

  return (
    <QuizResultWrapper 
      quiz={quiz}
      questions={questions}
      courseName={quiz.courses.name}
      attempt={latestAttempt}
      userAnswers={userAnswers}
      quizId={quizId}
      isFirstView={isFirstView}
    />
  );
}
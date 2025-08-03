import { notFound, redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import { getQuizQuestions } from '@/app/courses/actions';
import QuizHistoryPage from '@/components/QuizHistoryPage';

export const dynamic = 'force-dynamic';

export default async function QuizHistory({
  params,
}: {
  params: Promise<{ quizId: string }>;
}) {
  const resolvedParams = await params;
  const quizId = parseInt(resolvedParams.quizId, 10);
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

  // Get all quiz attempts for this user, ordered by submission time (newest first)
  const { data: attempts, error: attemptsError } = await supabase
    .from('quiz_attempts')
    .select('*')
    .eq('quiz_id', quizId)
    .eq('user_id', user.id)
    .order('submitted_at', { ascending: false });

  if (attemptsError) {
    console.error('Error fetching quiz attempts:', attemptsError);
  }

  // Load quiz questions to get total question count
  let totalQuestions = 0;
  if (quiz.file_path) {
    const questions = await getQuizQuestions(quiz.file_path);
    totalQuestions = questions ? questions.length : 0;
  }

  return (
    <QuizHistoryPage 
      quiz={quiz}
      attempts={attempts || []}
      courseName={quiz.courses.name}
      totalQuestions={totalQuestions}
    />
  );
}
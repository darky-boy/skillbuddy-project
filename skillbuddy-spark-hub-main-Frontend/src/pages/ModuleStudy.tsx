/**
 * MODULE STUDY PAGE - ModuleStudy.tsx
 * 
 * This page displays the interactive learning experience for a specific module.
 * It shows lessons one by one with navigation, followed by a quiz section.
 * 
 * Features:
 * - Lesson-by-lesson navigation
 * - Progress tracking
 * - Quiz functionality
 * - Completion status
 * - Responsive design
 */

import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { 
  BookOpen, 
  ArrowLeft, 
  ArrowRight, 
  CheckCircle, 
  Clock, 
  Trophy,
  Play,
  RotateCcw,
  Loader2,
  AlertCircle
} from 'lucide-react';

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Label } from '@/components/ui/label';
import SimpleLessonViewer from '@/components/SimpleLessonViewer';

import { 
  fetchModule, 
  getModuleProgress, 
  startModule, 
  completeLesson, 
  submitQuiz,
  resetProgress,
  completeModule,
  submitModuleQuestions,
  getUserModuleProgress,
  Progress,
  Module,
  formatDuration,
  getDifficultyColor,
  ApiError
} from '@/services/api';
import { useUser } from '@/contexts/UserContext';

type StudyPhase = 'lessons' | 'quiz' | 'completed';

const ModuleStudy: React.FC = () => {
  const { moduleId } = useParams<{ moduleId: string }>();
  const navigate = useNavigate();
  const { userId } = useUser();

  // State management
  const [module, setModule] = useState<Module | null>(null);
  const [progress, setProgress] = useState<Progress | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [currentLessonIndex, setCurrentLessonIndex] = useState(0);
  const [studyPhase, setStudyPhase] = useState<StudyPhase>('lessons');
  const [quizAnswers, setQuizAnswers] = useState<string[]>([]);
  const [submittingQuiz, setSubmittingQuiz] = useState(false);
  const [completingModule, setCompletingModule] = useState(false);
  const [completionError, setCompletionError] = useState<string | null>(null);

  // Load module and progress data
  useEffect(() => {
    const loadModuleData = async () => {
      if (!moduleId || !userId) return;

      try {
        setLoading(true);
        setError(null);

        // Load module and progress in parallel
        const [moduleData, progressData] = await Promise.all([
          fetchModule(moduleId),
          getModuleProgress(userId, moduleId)
        ]);

        setModule(moduleData);
        setProgress(progressData);

        // Set initial state based on progress
        if (progressData.isCompleted) {
          setStudyPhase('completed');
        } else if (progressData.completedLessons.length === moduleData.lessons.length) {
          setStudyPhase('quiz');
        } else {
          setStudyPhase('lessons');
          setCurrentLessonIndex(progressData.currentLesson);
        }

        // Initialize quiz answers if user has started quiz
        if (progressData.completedQuestions.length > 0) {
          const answers = new Array(moduleData.questions.length).fill('');
          progressData.completedQuestions.forEach(q => {
            answers[q.questionIndex] = q.answer;
          });
          setQuizAnswers(answers);
        } else {
          setQuizAnswers(new Array(moduleData.questions.length).fill(''));
        }

      } catch (err) {
        console.error('Error loading module data:', err);
        if (err instanceof ApiError) {
          setError(err.message || 'Failed to load module');
        } else {
          setError('An unexpected error occurred');
        }
      } finally {
        setLoading(false);
      }
    };

    loadModuleData();
  }, [moduleId, userId]);

  // Start module if not already started
  const handleStartModule = async () => {
    if (!moduleId || !userId || progress) return;

    try {
      const newProgress = await startModule(userId, moduleId);
      setProgress(newProgress);
    } catch (err) {
      console.error('Error starting module:', err);
      setError('Failed to start module');
    }
  };

  // Complete current lesson
  const handleCompleteLesson = async () => {
    if (!moduleId || !userId || !progress) return;

    try {
      setCompletingModule(true);
      setCompletionError(null);

      // If this is the last lesson, complete the entire module
      if (currentLessonIndex === module!.lessons.length - 1) {
        // First complete the current lesson
        const updatedProgress = await completeLesson(userId, moduleId, currentLessonIndex);
        setProgress(updatedProgress);

        // Submit questions if module has them
        if (module!.questions && module!.questions.length > 0) {
          // Get all answers from progress
          const answers = new Array(module!.questions.length).fill('');
          updatedProgress.completedQuestions.forEach(q => {
            answers[q.questionIndex] = q.answer;
          });
          
          // Submit questions using new endpoint
          await submitModuleQuestions(moduleId, userId, answers);
        }

        // Complete the module using new endpoint
        const completionResult = await completeModule(moduleId, userId);
        
        if (completionResult.success) {
          setStudyPhase('completed');
          
          // Redirect to Discover page after a short delay
          setTimeout(() => {
            navigate('/discover');
          }, 2000);
        } else {
          throw new Error(completionResult.message || 'Failed to complete module');
        }
      } else {
        // Regular lesson completion
        const updatedProgress = await completeLesson(userId, moduleId, currentLessonIndex);
        setProgress(updatedProgress);
        setCurrentLessonIndex(currentLessonIndex + 1);
      }
    } catch (err) {
      console.error('Error completing lesson:', err);
      if (err instanceof ApiError) {
        setCompletionError(err.message || 'Failed to complete lesson');
      } else {
        setCompletionError('An unexpected error occurred. Please try again.');
      }
    } finally {
      setCompletingModule(false);
    }
  };

  // Handle lesson change
  const handleLessonChange = (index: number) => {
    setCurrentLessonIndex(index);
  };

  // Check if current lesson can be marked complete
  const canMarkComplete = () => {
    if (!module || !progress) return false;
    
    // Must be on the last lesson
    if (currentLessonIndex !== module.lessons.length - 1) {
      return false;
    }
    
    // Check if module has any questions across all lessons
    const hasQuestions = module.lessons.some(lesson => 
      lesson.questions && lesson.questions.length > 0
    );
    
    if (hasQuestions) {
      // Check if all questions across all lessons have been attempted
      // For now, accept any answer as correct (no blank answers)
      const allQuestionsAnswered = module.lessons.every(lesson => {
        if (!lesson.questions || lesson.questions.length === 0) return true;
        
        return lesson.questions.every((question, questionIndex) => {
          const userAnswer = progress.completedQuestions.find(q => 
            q.questionIndex === questionIndex
          );
          return !!userAnswer && userAnswer.answer.trim() !== '';
        });
      });
      
      return allQuestionsAnswered;
    }
    
    // If no questions, can mark complete immediately on last lesson
    return true;
  };

  // Navigate to previous lesson
  const handlePreviousLesson = () => {
    if (currentLessonIndex > 0) {
      setCurrentLessonIndex(currentLessonIndex - 1);
    }
  };

  // Navigate to next lesson
  const handleNextLesson = () => {
    if (currentLessonIndex < module!.lessons.length - 1) {
      setCurrentLessonIndex(currentLessonIndex + 1);
    }
  };

  // Handle quiz answer change
  const handleQuizAnswerChange = (questionIndex: number, answer: string) => {
    const newAnswers = [...quizAnswers];
    newAnswers[questionIndex] = answer;
    setQuizAnswers(newAnswers);
  };

  // Submit quiz
  const handleSubmitQuiz = async () => {
    if (!moduleId || !userId || !module) return;

    // Check if all questions are answered
    const unansweredQuestions = quizAnswers.some(answer => !answer.trim());
    if (unansweredQuestions) {
      setError('Please answer all questions before submitting');
      return;
    }

    try {
      setSubmittingQuiz(true);
      setError(null);

      const result = await submitQuiz(userId, moduleId, quizAnswers);
      
      // Update progress with quiz results
      setProgress(result.data.progress);
      setStudyPhase('completed');
    } catch (err) {
      console.error('Error submitting quiz:', err);
      if (err instanceof ApiError) {
        setError(err.message || 'Failed to submit quiz');
      } else {
        setError('An unexpected error occurred');
      }
    } finally {
      setSubmittingQuiz(false);
    }
  };

  // Reset progress
  const handleResetProgress = async () => {
    if (!moduleId || !userId) return;

    try {
      await resetProgress(userId, moduleId);
      setProgress(null);
      setCurrentLessonIndex(0);
      setStudyPhase('lessons');
      setQuizAnswers(new Array(module!.questions.length).fill(''));
    } catch (err) {
      console.error('Error resetting progress:', err);
      setError('Failed to reset progress');
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="flex items-center gap-3">
          <Loader2 className="h-6 w-6 animate-spin text-primary" />
          <span className="text-muted-foreground">Loading module...</span>
        </div>
      </div>
    );
  }

  if (error || !module) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Alert variant="destructive" className="max-w-md">
          <AlertCircle className="h-4 w-4" />
          <AlertDescription>
            {error || 'Module not found'}
            <Button 
              variant="outline" 
              size="sm" 
              className="ml-4"
              onClick={() => navigate('/discover')}
            >
              Back to Discover
            </Button>
          </AlertDescription>
        </Alert>
      </div>
    );
  }

  const currentLesson = module.lessons[currentLessonIndex];
  const isLessonCompleted = progress?.completedLessons.includes(currentLessonIndex) || false;
  const allLessonsCompleted = progress?.completedLessons.length === module.lessons.length;
  const isQuizCompleted = progress?.isCompleted || false;

  return (
    <div className="h-screen flex flex-col bg-background">
      {/* Header */}
      <div className="border-b border-border bg-card/50 backdrop-blur-sm flex-shrink-0">
        <div className="max-w-7xl mx-auto p-6">
          <div className="flex items-center justify-between mb-4">
            <Button 
              variant="ghost" 
              onClick={() => navigate('/discover')}
              className="flex items-center gap-2"
            >
              <ArrowLeft className="h-4 w-4" />
              Back to Discover
            </Button>
            
            <div className="flex items-center gap-2">
              <Badge className={getDifficultyColor(module.difficulty)}>
                {module.difficulty}
              </Badge>
              <Badge variant="outline">
                {module.category}
              </Badge>
            </div>
          </div>

          <div className="text-center">
            <h1 className="text-3xl font-bold text-foreground mb-2">
              {module.title}
            </h1>
            <p className="text-muted-foreground mb-4">
              {module.description}
            </p>
            
            {/* Progress indicator */}
            <div className="flex items-center justify-center gap-4 text-sm text-muted-foreground">
              <div className="flex items-center gap-1">
                <BookOpen className="h-4 w-4" />
                <span>{progress?.completedLessons.length || 0} / {module.lessons.length} lessons</span>
              </div>
              <div className="flex items-center gap-1">
                <Clock className="h-4 w-4" />
                <span>{formatDuration(module.estimatedTime)}</span>
              </div>
              {isQuizCompleted && (
                <div className="flex items-center gap-1 text-green-600">
                  <Trophy className="h-4 w-4" />
                  <span>Score: {progress?.score}%</span>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 overflow-hidden">
        {error && (
          <Alert variant="destructive" className="mb-6">
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>
              {error}
            </AlertDescription>
          </Alert>
        )}

        {/* Study Phase: Lessons */}
        {studyPhase === 'lessons' && module && (
          <div className="h-full">
            <SimpleLessonViewer
              module={module}
              onModuleComplete={() => navigate('/discover')}
              onNavigateBack={() => navigate('/discover')}
            />
          </div>
        )}

        {/* Study Phase: Quiz */}
        {studyPhase === 'quiz' && (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Trophy className="h-5 w-5" />
                Quiz: Test Your Knowledge
              </CardTitle>
              <CardDescription>
                Answer all questions to complete the module
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-6">
                {module.questions.map((question, index) => (
                  <div key={index} className="space-y-3">
                    <h4 className="font-medium text-foreground">
                      {index + 1}. {question.question}
                    </h4>
                    <RadioGroup
                      value={quizAnswers[index] || ''}
                      onValueChange={(value) => handleQuizAnswerChange(index, value)}
                    >
                      {question.options.map((option, optionIndex) => (
                        <div key={optionIndex} className="flex items-center space-x-2">
                          <RadioGroupItem value={option} id={`q${index}-${optionIndex}`} />
                          <Label htmlFor={`q${index}-${optionIndex}`} className="cursor-pointer">
                            {option}
                          </Label>
                        </div>
                      ))}
                    </RadioGroup>
                  </div>
                ))}
              </div>

              <div className="flex items-center justify-between mt-8">
                <Button 
                  variant="outline" 
                  onClick={() => setStudyPhase('lessons')}
                >
                  <ArrowLeft className="h-4 w-4 mr-2" />
                  Back to Lessons
                </Button>

                <Button 
                  onClick={handleSubmitQuiz}
                  disabled={submittingQuiz || quizAnswers.some(answer => !answer.trim())}
                >
                  {submittingQuiz ? (
                    <>
                      <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                      Submitting...
                    </>
                  ) : (
                    <>
                      <Trophy className="h-4 w-4 mr-2" />
                      Submit Quiz
                    </>
                  )}
                </Button>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Study Phase: Completed */}
        {studyPhase === 'completed' && progress && (
          <Card>
            <CardHeader className="text-center">
              <div className="mx-auto w-16 h-16 bg-green-100 dark:bg-green-900 rounded-full flex items-center justify-center mb-4">
                <Trophy className="h-8 w-8 text-green-600" />
              </div>
              <CardTitle className="text-2xl text-green-600">
                Congratulations!
              </CardTitle>
              <CardDescription>
                You have successfully completed "{module.title}"
              </CardDescription>
            </CardHeader>
            <CardContent className="text-center space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="p-4 bg-card rounded-lg">
                  <div className="text-2xl font-bold text-primary">
                    {progress.score}%
                  </div>
                  <div className="text-sm text-muted-foreground">Final Score</div>
                </div>
                <div className="p-4 bg-card rounded-lg">
                  <div className="text-2xl font-bold text-primary">
                    {progress.completedLessons.length}
                  </div>
                  <div className="text-sm text-muted-foreground">Lessons Completed</div>
                </div>
                <div className="p-4 bg-card rounded-lg">
                  <div className="text-2xl font-bold text-primary">
                    {progress.completedQuestions.filter(q => q.isCorrect).length}
                  </div>
                  <div className="text-sm text-muted-foreground">Correct Answers</div>
                </div>
              </div>

              <div className="flex items-center justify-center gap-4">
                <Button 
                  variant="outline" 
                  onClick={() => navigate('/discover')}
                >
                  <ArrowLeft className="h-4 w-4 mr-2" />
                  Back to Discover
                </Button>
                <Button 
                  variant="outline" 
                  onClick={handleResetProgress}
                >
                  <RotateCcw className="h-4 w-4 mr-2" />
                  Retake Module
                </Button>
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
};

export default ModuleStudy;

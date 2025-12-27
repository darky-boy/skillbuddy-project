/**
 * SIMPLE LESSON VIEWER - Clean, working prototype
 * 
 * A simplified lesson viewer that:
 * - Shows lessons one by one
 * - Tracks progress properly
 * - Has a working "Complete" button
 * - Updates progress bar correctly
 */

import React, { useState, useEffect } from 'react';
import { 
  BookOpen, 
  ArrowLeft, 
  ArrowRight, 
  CheckCircle, 
  Clock, 
  Menu,
  ChevronLeft,
  ChevronRight,
  Play,
  Lock,
  AlertCircle,
  Loader2,
  AlertTriangle
} from 'lucide-react';

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from '@/components/ui/sheet';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';

import { 
  Module, 
  Progress as ProgressType,
  startModule,
  completeLesson,
  completeModuleProgress,
  getModuleProgressSimple,
  ApiError
} from '@/services/api';
import { useUser } from '@/contexts/UserContext';

interface SimpleLessonViewerProps {
  module: Module;
  onModuleComplete: () => void;
  onNavigateBack: () => void;
}

interface LessonProgress {
  lessonIndex: number;
  isCompleted: boolean;
  questionsAnswered: boolean;
  answers: { [questionId: string]: string };
  submittedAnswers: { [questionId: string]: string };
}

const SimpleLessonViewer: React.FC<SimpleLessonViewerProps> = ({
  module,
  onModuleComplete,
  onNavigateBack
}) => {
  const { userId } = useUser();
  const { toast } = useToast();

  // State management
  const [loading, setLoading] = useState(true);
  const [progress, setProgress] = useState<ProgressType | null>(null);
  const [currentLessonIndex, setCurrentLessonIndex] = useState(0);
  const [lessonProgress, setLessonProgress] = useState<LessonProgress[]>([]);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [completingLesson, setCompletingLesson] = useState(false);

  // Demo questions for each lesson (2 questions per lesson)
  const demoQuestions = [
    {
      id: 'q1',
      question: 'What is the main topic of this lesson?',
      options: ['Option A', 'Option B', 'Option C', 'Option D'],
      correctAnswer: 0
    },
    {
      id: 'q2',
      question: 'Which concept is most important?',
      options: ['Concept 1', 'Concept 2', 'Concept 3', 'Concept 4'],
      correctAnswer: 1
    }
  ];

  // Initialize lesson progress when module changes
  useEffect(() => {
    if (module && module.lessons) {
      const initialProgress = module.lessons.map((_, index) => ({
        lessonIndex: index,
        isCompleted: false,
        questionsAnswered: false,
        answers: {},
        submittedAnswers: {}
      }));
      setLessonProgress(initialProgress);
    }
  }, [module]);

  // Load progress when component mounts
  useEffect(() => {
    const loadProgress = async () => {
      if (!userId || !module || !module._id) {
        setLoading(false);
        return;
      }

      try {
        setLoading(true);
        console.log('🔄 Loading progress for module:', module._id, 'user:', userId);
        console.log('📡 API Base URL:', '/api');
        
        // Try to get existing progress
        console.log('🔍 Checking for existing progress...');
        let moduleProgress = await getModuleProgressSimple(userId, module._id);
        console.log('📊 Existing progress result:', moduleProgress);
        
        if (!moduleProgress) {
          // Start module if no progress exists
          console.log('📝 No progress found, starting module...');
          try {
            const startResult = await startModule(userId, module._id);
            if (startResult && startResult.data) {
              moduleProgress = startResult.data;
              console.log('✅ Successfully started module:', moduleProgress);
            } else {
              console.error('❌ Failed to start module - invalid response:', startResult);
              throw new Error('Failed to start module');
            }
          } catch (startError) {
            console.error('❌ Error starting module:', startError);
            throw startError;
          }
        }

        setProgress(moduleProgress);
        
        // Update lesson progress based on existing progress
        if (moduleProgress && moduleProgress.completedItems && lessonProgress.length > 0) {
          const updatedLessonProgress = lessonProgress.map((lesson, index) => ({
            ...lesson,
            isCompleted: moduleProgress.completedItems.some(item => item.itemId === index),
            questionsAnswered: moduleProgress.completedItems.some(item => item.itemId === index)
          }));
          setLessonProgress(updatedLessonProgress);
          
          // Set current lesson to first incomplete lesson
          const firstIncomplete = updatedLessonProgress.findIndex(lesson => !lesson.isCompleted);
          if (firstIncomplete !== -1) {
            setCurrentLessonIndex(firstIncomplete);
          }
        }

      } catch (error) {
        console.error('❌ Error loading progress:', error);
        toast({
          title: "Warning",
          description: "Could not load progress data, but you can still continue learning",
          variant: "default"
        });
      } finally {
        setLoading(false);
      }
    };

    loadProgress();
  }, [userId, module?._id, lessonProgress.length]);

  // Get current lesson
  const currentLesson = module?.lessons?.[currentLessonIndex] || null;
  const currentLessonProgress = lessonProgress?.[currentLessonIndex] || null;

  // Check if current lesson questions are answered
  const areQuestionsAnswered = () => {
    if (!currentLessonProgress) return false;
    return Object.keys(currentLessonProgress.answers).length === demoQuestions.length &&
           Object.values(currentLessonProgress.answers).every(answer => answer.trim() !== '');
  };

  // Handle question answer change
  const handleAnswerChange = (questionId: string, answer: string) => {
    if (!currentLessonProgress) return;
    
    const updatedLessonProgress = lessonProgress.map((lesson, index) => {
      if (index === currentLessonIndex) {
        return {
          ...lesson,
          answers: {
            ...lesson.answers,
            [questionId]: answer
          }
        };
      }
      return lesson;
    });
    setLessonProgress(updatedLessonProgress);
  };

  // Submit MCQ answers (local validation only)
  const handleSubmitAnswers = () => {
    if (!currentLessonProgress || completingLesson) return;

    try {
      setCompletingLesson(true);
      console.log('📝 Submitting answers for lesson:', currentLessonIndex);

      // Update lesson progress locally to show completion
      const updatedLessonProgress = lessonProgress.map((lesson, index) => {
        if (index === currentLessonIndex) {
          return {
            ...lesson,
            isCompleted: true,
            questionsAnswered: true
          };
        }
        return lesson;
      });
      setLessonProgress(updatedLessonProgress);

      // Show success message
      toast({
        title: "Answers Submitted!",
        description: "Click 'Next' to continue to the next lesson.",
        variant: "default"
      });

    } catch (error) {
      console.error('❌ Error submitting answers:', error);
      toast({
        title: "Error",
        description: "Failed to submit answers. Please try again.",
        variant: "destructive"
      });
    } finally {
      setCompletingLesson(false);
    }
  };

  // Handle Next button - calls progress API and navigates
  const handleNextLesson = async () => {
    if (!userId || !module || !module._id || !currentLessonProgress) {
      console.error('❌ Missing required data:', {
        userId: !!userId,
        module: !!module,
        moduleId: !!module?._id,
        currentLessonProgress: !!currentLessonProgress
      });
      return;
    }

    try {
      setCompletingLesson(true);
      console.log('➡️ Moving to next lesson:', currentLessonIndex);
      console.log('🔍 Debug - userId:', userId);
      console.log('🔍 Debug - module._id:', module._id);
      console.log('🔍 Debug - currentLessonIndex:', currentLessonIndex);
      console.log('🔍 Debug - currentLessonProgress:', currentLessonProgress);

      // Validate all parameters before making API call
      if (!userId || !module._id || currentLessonIndex === undefined) {
        console.error('❌ Invalid parameters for API call:', {
          userId,
          moduleId: module._id,
          lessonIndex: currentLessonIndex
        });
        toast({
          title: "Error",
          description: "Missing required data. Please refresh the page.",
          variant: "destructive"
        });
        return;
      }

      // Call progress API to update server
      const updatedProgress = await completeLesson(userId, module._id, currentLessonIndex);
      console.log('✅ Progress updated:', updatedProgress);
      setProgress(updatedProgress);

      // Check if this is the last lesson
      const isLastLesson = currentLessonIndex === module.lessons.length - 1;
      
      if (isLastLesson) {
        // This is the last lesson - mark module as completed
        console.log('🎯 Completing module...');
        const completedProgress = await completeModuleProgress(userId, module._id);
        console.log('🎉 Module completed:', completedProgress);
        setProgress(completedProgress);
        
        toast({
          title: "Congratulations!",
          description: "You have completed this module!",
          variant: "default"
        });
        
        // Auto-return to Discover tab after a short delay
        setTimeout(() => {
          console.log('🔄 Auto-returning to Discover tab...');
          // Force refresh the Discover tab to show updated completion status
          if ((window as any).refreshDiscoverTab) {
            console.log('🔄 Triggering Discover tab refresh...');
            (window as any).refreshDiscoverTab();
          }
          onModuleComplete();
        }, 2000);
      } else {
        // Move to next lesson
        setCurrentLessonIndex(currentLessonIndex + 1);
        
        toast({
          title: "Lesson Completed!",
          description: "Great job! Moving to next lesson.",
          variant: "default"
        });
      }

    } catch (error) {
      console.error('❌ Error updating progress:', error);
      toast({
        title: "Error",
        description: "Failed to update progress. Please try again.",
        variant: "destructive"
      });
    } finally {
      setCompletingLesson(false);
    }
  };

  // Navigate to lesson
  const navigateToLesson = (index: number) => {
    if (index >= 0 && index < module.lessons.length) {
      setCurrentLessonIndex(index);
      setMobileMenuOpen(false);
    }
  };

  // Calculate progress percentage
  const progressPercentage = lessonProgress && lessonProgress.length > 0 
    ? (lessonProgress.filter(lesson => lesson.isCompleted).length / lessonProgress.length) * 100 
    : 0;

  // Loading state
  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="flex items-center gap-3">
          <Loader2 className="h-6 w-6 animate-spin text-primary" />
          <span className="text-muted-foreground">Loading module...</span>
        </div>
      </div>
    );
  }

  // Error states
  if (!module || !module._id) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <AlertCircle className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
          <h3 className="text-lg font-semibold text-foreground mb-2">Module Not Found</h3>
          <p className="text-muted-foreground mb-4">The requested module could not be loaded.</p>
          <Button onClick={onNavigateBack} variant="outline">
            <ArrowLeft className="h-4 w-4 mr-2" />
            Go Back
          </Button>
        </div>
      </div>
    );
  }

  if (!module.lessons || !Array.isArray(module.lessons) || module.lessons.length === 0) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <BookOpen className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
          <h3 className="text-lg font-semibold text-foreground mb-2">No Lessons Available</h3>
          <p className="text-muted-foreground mb-4">This module doesn't have any lessons yet.</p>
          <Button onClick={onNavigateBack} variant="outline">
            <ArrowLeft className="h-4 w-4 mr-2" />
            Go Back
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-full bg-background">
      {/* Desktop Navigation */}
      <div className="hidden lg:block w-80 border-r border-border bg-card/50">
        <div className="p-6">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-lg font-semibold">Lessons</h2>
            <Badge variant="outline">
              {lessonProgress.filter(l => l.isCompleted).length} / {module.lessons.length}
            </Badge>
          </div>

          {/* Progress Bar */}
          <div className="mb-6">
            <div className="flex items-center justify-between text-sm text-muted-foreground mb-2">
              <span>Progress</span>
              <span>{Math.round(progressPercentage)}%</span>
            </div>
            <Progress value={progressPercentage} className="h-2" />
          </div>

          {/* Lesson List */}
          <div className="space-y-2">
            {module.lessons.map((lesson, index) => {
              const isCompleted = lessonProgress[index]?.isCompleted || false;
              const isCurrent = index === currentLessonIndex;
              
              return (
                <button
                  key={index}
                  onClick={() => navigateToLesson(index)}
                  className={`w-full text-left p-3 rounded-lg transition-colors ${
                    isCurrent 
                      ? 'bg-primary text-primary-foreground' 
                      : isCompleted 
                        ? 'bg-green-50 dark:bg-green-900/20 text-green-700 dark:text-green-300 hover:bg-green-100 dark:hover:bg-green-900/30' 
                        : 'bg-card hover:bg-accent text-foreground'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    {isCompleted ? (
                      <CheckCircle className="h-5 w-5 text-green-600" />
                    ) : (
                      <div className={`h-5 w-5 rounded-full border-2 ${
                        isCurrent ? 'border-primary-foreground' : 'border-muted-foreground'
                      }`} />
                    )}
                    <div className="flex-1 min-w-0">
                      <div className="font-medium truncate">
                        Lesson {index + 1}
                      </div>
                      <div className="text-sm opacity-75 truncate">
                        {lesson.title || `Lesson ${index + 1}`}
                      </div>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Mobile Navigation */}
      <div className="lg:hidden fixed top-4 left-4 z-50">
        <Sheet open={mobileMenuOpen} onOpenChange={setMobileMenuOpen}>
          <SheetTrigger asChild>
            <Button variant="outline" size="sm">
              <Menu className="h-4 w-4" />
            </Button>
          </SheetTrigger>
          <SheetContent side="left" className="w-80">
            <SheetHeader>
              <SheetTitle>Lessons</SheetTitle>
            </SheetHeader>
            <div className="mt-6">
              {/* Progress Bar */}
              <div className="mb-6">
                <div className="flex items-center justify-between text-sm text-muted-foreground mb-2">
                  <span>Progress</span>
                  <span>{Math.round(progressPercentage)}%</span>
                </div>
                <Progress value={progressPercentage} className="h-2" />
              </div>

              {/* Lesson List */}
              <div className="space-y-2">
                {module.lessons.map((lesson, index) => {
                  const isCompleted = lessonProgress[index]?.isCompleted || false;
                  const isCurrent = index === currentLessonIndex;
                  
                  return (
                    <button
                      key={index}
                      onClick={() => navigateToLesson(index)}
                      className={`w-full text-left p-3 rounded-lg transition-colors ${
                        isCurrent 
                          ? 'bg-primary text-primary-foreground' 
                          : isCompleted 
                            ? 'bg-green-50 dark:bg-green-900/20 text-green-700 dark:text-green-300' 
                            : 'bg-card hover:bg-accent text-foreground'
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        {isCompleted ? (
                          <CheckCircle className="h-5 w-5 text-green-600" />
                        ) : (
                          <div className={`h-5 w-5 rounded-full border-2 ${
                            isCurrent ? 'border-primary-foreground' : 'border-muted-foreground'
                          }`} />
                        )}
                        <div className="flex-1 min-w-0">
                          <div className="font-medium truncate">
                            Lesson {index + 1}
                          </div>
                          <div className="text-sm opacity-75 truncate">
                            {lesson.title || `Lesson ${index + 1}`}
                          </div>
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          </SheetContent>
        </Sheet>
      </div>

      {/* Main Content */}
      <div className="flex-1 flex flex-col">
        {/* Professional Compact Header */}
        <div className="border-b border-border/50 bg-background/95 backdrop-blur-md px-4 py-3 sticky top-0 z-30">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="h-2 w-2 rounded-full bg-primary shadow-sm"></div>
              <span className="text-sm font-medium text-muted-foreground">
                {progress?.isCompleted ? (
                  <span className="text-green-600 font-semibold">🎉 Module Completed!</span>
                ) : (
                  `Lesson ${currentLessonIndex + 1} of ${module.lessons.length}`
                )}
              </span>
              <div className="h-4 w-px bg-border/50"></div>
              <h1 className="text-lg font-semibold text-foreground truncate max-w-md tracking-tight">
                {module.title}
              </h1>
            </div>
            <div className="flex items-center gap-3">
              <div className="text-right">
                <div className="text-xs text-muted-foreground font-medium">Progress</div>
                <div className="text-sm font-semibold">
                  {progress?.isCompleted ? "100%" : `${progressPercentage.toFixed(0)}%`}
                </div>
              </div>
              <div className="h-8 w-8 rounded-full bg-primary/10 flex items-center justify-center border border-primary/20">
                <div className="h-3 w-3 rounded-full bg-primary shadow-sm"></div>
              </div>
            </div>
          </div>
        </div>

        {/* Lesson Content */}
        <div className="flex-1 overflow-y-auto p-4">
          {currentLesson ? (
            <div className="max-w-4xl mx-auto space-y-6">
              {/* Lesson Title */}
              <div className="border-b border-border/50 pb-4">
                <h2 className="text-2xl font-semibold text-foreground mb-2 tracking-tight">
                  {currentLesson.title || `Lesson ${currentLessonIndex + 1}`}
                </h2>
                {currentLesson.description && (
                  <p className="text-sm text-muted-foreground leading-relaxed">
                    {currentLesson.description}
                  </p>
                )}
              </div>

              {/* Lesson Content */}
              <Card className="border-border/50 shadow-sm rounded-xl">
                <CardContent className="p-6">
                  <div className="prose prose-sm prose-gray dark:prose-invert max-w-none">
                    {currentLesson.content ? (
                      <div dangerouslySetInnerHTML={{ __html: currentLesson.content }} />
                    ) : (
                      <div className="space-y-3 text-sm leading-relaxed">
                        <p className="text-muted-foreground">This lesson covers important concepts and practical examples.</p>
                        <p className="text-muted-foreground">Read through the content carefully and answer the questions below to test your understanding.</p>
                        <p className="text-muted-foreground">Once you've answered all questions, you can mark this lesson as complete.</p>
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>

              {/* Demo Questions */}
              <Card className="border-border/50 shadow-sm rounded-xl">
                <CardHeader className="pb-4">
                  <CardTitle className="flex items-center gap-2 text-lg font-semibold">
                    <BookOpen className="h-4 w-4" />
                    Test Your Knowledge
                  </CardTitle>
                  <CardDescription className="text-sm">
                    Answer these questions to complete the lesson
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-5">
                  {demoQuestions.map((question, questionIndex) => (
                    <div key={question.id} className="space-y-3">
                      <h4 className="font-medium text-foreground">
                        {questionIndex + 1}. {question.question}
                      </h4>
                      <RadioGroup
                        value={currentLessonProgress?.answers[question.id] || ''}
                        onValueChange={(value) => handleAnswerChange(question.id, value)}
                      >
                        {question.options.map((option, optionIndex) => (
                          <div key={optionIndex} className="flex items-center space-x-2">
                            <RadioGroupItem 
                              value={option} 
                              id={`${question.id}-${optionIndex}`} 
                            />
                            <Label 
                              htmlFor={`${question.id}-${optionIndex}`} 
                              className="cursor-pointer"
                            >
                              {option}
                            </Label>
                          </div>
                        ))}
                      </RadioGroup>
                    </div>
                  ))}
                </CardContent>
              </Card>
            </div>
          ) : (
            <div className="flex items-center justify-center h-64">
              <div className="text-center">
                <AlertCircle className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                <h3 className="text-lg font-semibold text-foreground mb-2">Lesson Not Found</h3>
                <p className="text-muted-foreground">The requested lesson could not be loaded.</p>
              </div>
            </div>
          )}
        </div>

        {/* Professional Footer Navigation */}
        <div className="border-t border-border/50 bg-background/95 backdrop-blur-md px-4 py-3 sticky bottom-0 z-30">
          <div className="flex items-center justify-between">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => navigateToLesson(currentLessonIndex - 1)}
              disabled={currentLessonIndex === 0}
              className="h-9 px-4 text-sm rounded-lg hover:bg-muted/50 transition-all duration-200"
            >
              <ChevronLeft className="h-4 w-4 mr-2" />
              Previous
            </Button>

            <div className="flex items-center gap-3">
              {currentLessonProgress?.isCompleted && (
                <Badge variant="default" className="bg-green-600 text-xs h-6 px-3 font-medium">
                  <CheckCircle className="h-3 w-3 mr-1" />
                  Completed
                </Badge>
              )}
              
              <Button
                size="sm"
                onClick={handleSubmitAnswers}
                disabled={!areQuestionsAnswered() || completingLesson || currentLessonProgress?.isCompleted}
                className="h-9 px-4 text-sm rounded-lg transition-all duration-200"
              >
                {completingLesson ? (
                  <>
                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                    Submitting...
                  </>
                ) : currentLessonProgress?.isCompleted ? (
                  <>
                    <CheckCircle className="h-4 w-4 mr-2" />
                    Submitted
                  </>
                ) : (
                  <>
                    <CheckCircle className="h-4 w-4 mr-2" />
                    Submit
                  </>
                )}
              </Button>
            </div>

            <Button
              variant="ghost"
              size="sm"
              onClick={() => {
                // If module is completed, go back to dashboard
                if (progress?.isCompleted) {
                  onModuleComplete();
                } else {
                  // Otherwise, handle next lesson (calls progress API)
                  handleNextLesson();
                }
              }}
              disabled={!currentLessonProgress?.isCompleted || completingLesson}
              className="h-9 px-4 text-sm rounded-lg hover:bg-muted/50 transition-all duration-200"
            >
              {completingLesson ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  Processing...
                </>
              ) : progress?.isCompleted ? (
                <>
                  Back to Dashboard
                  <ChevronRight className="h-4 w-4 ml-2" />
                </>
              ) : currentLessonIndex === module.lessons.length - 1 ? (
                <>
                  Complete Module
                  <CheckCircle className="h-4 w-4 ml-2" />
                </>
              ) : (
                <>
                  Next
                  <ChevronRight className="h-4 w-4 ml-2" />
                </>
              )}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SimpleLessonViewer;

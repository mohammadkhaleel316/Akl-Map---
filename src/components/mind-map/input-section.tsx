
'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { z } from 'zod';

import { Button } from '@/components/ui/button';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Textarea } from '@/components/ui/textarea';
import { BrainCircuit, Sparkles } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Card, CardContent } from '../ui/card';

const formSchema = z.object({
  inputType: z.enum(['topic', 'text'], {
    required_error: 'الرجاء تحديد نوع الإدخال.',
  }),
  input: z.string().min(3, {
    message: 'يجب أن يحتوي الإدخال على 3 أحرف على الأقل.',
  }),
});

type InputSectionProps = {
  onGenerate: (data: z.infer<typeof formSchema>) => void;
  isLoading: boolean;
  inlineLayout?: boolean;
};

export default function InputSection({ onGenerate, isLoading, inlineLayout = false }: InputSectionProps) {
  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      inputType: 'topic',
      input: '',
    },
  });


  function onSubmit(values: z.infer<typeof formSchema>) {
    onGenerate(values);
  }

  const content = (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 h-full flex flex-col">
        <div className={cn("space-y-4", inlineLayout ? "flex-shrink" : "flex-1")}>
          <FormField
            control={form.control}
            name="inputType"
            render={({ field }) => (
              <FormItem className="space-y-2">
                <FormLabel className={cn("font-headline", inlineLayout && "sr-only")}>نوع الإدخال</FormLabel>
                <FormControl>
                  <RadioGroup
                    onValueChange={field.onChange}
                    defaultValue={field.value}
                    className="flex items-center justify-center space-x-4 space-x-reverse"
                  >
                    <FormItem className="flex items-center space-x-2 space-x-reverse">
                      <FormControl>
                        <RadioGroupItem value="topic" id="topic"/>
                      </FormControl>
                      <FormLabel htmlFor="topic" className="font-normal cursor-pointer">
                        فكرة أو موضوع
                      </FormLabel>
                    </FormItem>
                    <FormItem className="flex items-center space-x-2 space-x-reverse">
                      <FormControl>
                        <RadioGroupItem value="text" id="text" />
                      </FormControl>
                      <FormLabel htmlFor="text" className="font-normal cursor-pointer">
                        نص تفصيلي
                      </FormLabel>
                    </FormItem>
                  </RadioGroup>
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="input"
            render={({ field }) => (
              <FormItem>
                <FormLabel className="font-headline sr-only">
                  {form.watch('inputType') === 'topic' ? 'ما هو موضوعك؟' : 'ما هو النص الذي تريد تحليله؟'}
                </FormLabel>
                <FormControl>
                  <Textarea
                    placeholder={form.watch('inputType') === 'topic' ? "مثال: مستقبل الذكاء الاصطناعي..." : "الصق النص هنا لتحليله..."}
                    className="resize-none min-h-[100px] shadow-inner"
                    {...field}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>
        <Button type="submit" disabled={isLoading} size="lg" className="w-full font-bold">
          {isLoading ? (
            <>
              <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
              </svg>
              ...جاري الإنشاء
            </>
          ) : (
            <>
              <Sparkles className="ml-2 h-5 w-5"/>
              أنشئ الخريطة
            </>
          )}
        </Button>
      </form>
    </Form>
  );

  if (inlineLayout) {
    return (
        <Card className='p-6 bg-card/80 backdrop-blur-sm border-border/50'>
            <CardContent className='p-0'>
                {content}
            </CardContent>
        </Card>
    )
  }

  return (
    <div className="flex flex-col h-full">
        {content}
    </div>
  )
}

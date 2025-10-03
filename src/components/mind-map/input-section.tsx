'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { z } from 'zod';

import { Button } from '@/components/ui/button';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Textarea } from '@/components/ui/textarea';
import { BrainCircuit, PanelLeftOpen } from 'lucide-react';
import { useSidebar } from '../ui/sidebar';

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
};

export default function InputSection({ onGenerate, isLoading }: InputSectionProps) {
  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      inputType: 'topic',
      input: '',
    },
  });
  const { toggleSidebar } = useSidebar();


  function onSubmit(values: z.infer<typeof formSchema>) {
    onGenerate(values);
  }

  return (
    <div className="flex flex-col h-full">
       <div className="flex justify-end mb-4">
        <Button variant="ghost" size="icon" onClick={toggleSidebar}>
          <PanelLeftOpen />
          <span className="sr-only">إغلاق الشريط الجانبي</span>
        </Button>
      </div>
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8 h-full flex flex-col">
          <div className="space-y-4 flex-1">
            <FormField
              control={form.control}
              name="inputType"
              render={({ field }) => (
                <FormItem className="space-y-3">
                  <FormLabel className="font-headline">نوع الإدخال</FormLabel>
                  <FormControl>
                    <RadioGroup
                      onValueChange={field.onChange}
                      defaultValue={field.value}
                      className="flex space-x-4 space-x-reverse"
                    >
                      <FormItem className="flex items-center space-x-2 space-x-reverse">
                        <FormControl>
                          <RadioGroupItem value="topic" />
                        </FormControl>
                        <FormLabel className="font-normal">موضوع</FormLabel>
                      </FormItem>
                      <FormItem className="flex items-center space-x-2 space-x-reverse">
                        <FormControl>
                          <RadioGroupItem value="text" />
                        </FormControl>
                        <FormLabel className="font-normal">نص</FormLabel>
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
                  <FormLabel className="font-headline">
                    {form.watch('inputType') === 'topic' ? 'ما هو موضوعك؟' : 'ما هو النص الذي تريد تحليله؟'}
                  </FormLabel>
                  <FormControl>
                    <Textarea
                      placeholder="مثال: مستقبل الذكاء الاصطناعي..."
                      className="resize-none min-h-[200px]"
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>
          <Button type="submit" disabled={isLoading} className="w-full font-bold">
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
                <BrainCircuit className="ml-2 h-5 w-5"/>
                ارسم الخريطة
              </>
            )}
          </Button>
        </form>
      </Form>
    </div>
  );
}

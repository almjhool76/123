import React from 'react';
import { Wrench } from 'lucide-react';
import Card from './Card';

const Placeholder = ({ title }) => {
  return (
    <div className="flex flex-col items-center justify-center h-full">
        <Card className="p-12 text-center w-full max-w-lg">
            <Wrench className="mx-auto h-16 w-16 text-primary-500" strokeWidth={1.5} />
            <h2 className="mt-4 text-2xl font-bold text-gray-900 dark:text-white">
                {title || 'صفحة قيد الإنشاء'}
            </h2>
            <p className="mt-2 text-base text-gray-600 dark:text-gray-400">
                نحن نعمل بجد لإكمال هذه الميزة. ستكون متاحة قريباً!
            </p>
        </Card>
    </div>
  );
};

export default Placeholder;

// src/pages/GeoportalMap.tsx
import React from 'react';
import { Helmet } from 'react-helmet-async';
import Header from '../components/Header';
import Footer from '../components/Footer';

const GeoportalMap: React.FC = () => {
    return (
        <>
            <Helmet>
                <title>Geoportal Map</title>
            </Helmet>
            <div className="flex flex-col min-h-screen">
                <Header />
                <main className="flex-grow">
                    <div className="max-w-7xl mx-auto py-8 px-4">
                        <h1 className="text-3xl font-bold mb-4">Geoportal Map</h1>
                        <p className="mb-6 text-gray-700">Explore our interactive geoportal map to visualize spatial data and gain insights.</p>
                        <div className="w-full h-96 bg-gray-200 rounded-lg flex items-center justify-center">
                            <p className="text-gray-500">[Map Component Placeholder]</p>
                        </div>
                    </div>
                </main>
                <Footer />
            </div>
        </>
    );
};

export default GeoportalMap;
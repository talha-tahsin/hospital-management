// src/pages/Organizations.tsx
import React from 'react';
import { Helmet } from 'react-helmet-async';
import Header from '../components/Header';
import Footer from '../components/Footer';

// Import images directly
import org1 from '../assets/organizations/org_1.png';
import org2 from '../assets/organizations/org_2.png';
import org3 from '../assets/organizations/org_3.png';

const Organizations: React.FC = () => {
    const organizations = [
        {
            name: 'HealthTech Innovators',
            description: 'Leading the way in healthcare technology advancements.',
            logo: org1,
        },
        {
            name: 'Global Health Alliance',
            description: 'Collaborating globally to improve health outcomes.',
            logo: org2,
        },
        {
            name: 'Patient Advocacy Group',
            description: 'Empowering patients and advocating for their rights.',
            logo: org3,
        }
    ];

    return (
        <>
            <Helmet>
                <title>Organizations</title>
            </Helmet>
            <div className="flex flex-col min-h-screen">
                <Header />
                <main className="flex-grow">
                    <div className="max-w-7xl mx-auto py-8 px-4">
                        <h1 className="text-3xl font-bold mb-4">Organizations</h1>
                        <p className="mb-6 text-gray-700">Discover the various organizations that are part of our network and their contributions to the healthcare ecosystem.</p>
                        <div className="grid md:grid-cols-2 gap-6">
                            {organizations.map((org, index) => (
                                <div key={index} className="bg-white p-6 rounded-lg shadow-md">
                                    <img src={org.logo} alt={org.name} className="w-16 h-16 object-contain mb-4" />
                                    <h2 className="text-xl font-bold mb-2">{org.name}</h2>
                                    <p className="text-gray-700">{org.description}</p>
                                </div>
                            ))}
                        </div>
                    </div>
                </main>
                <Footer />
            </div>
        </>
    );
};

export default Organizations;
'use client';

import { usePathname } from 'next/navigation';
import Link from 'next/link';
import { SidebarMenu, SidebarMenuItem, SidebarMenuButton } from '@/components/ui/sidebar';
import { Stethoscope, Users, Calendar, Bell, LayoutDashboard, FileText, LogIn, BriefcaseMedical } from 'lucide-react';

const navItems = [
  { href: '/', label: 'Dashboard', icon: <LayoutDashboard /> },
  { href: '/symptom-checker', label: 'Symptom Checker', icon: <Stethoscope /> },
  { href: '/providers', label: 'Providers', icon: <Users /> },
  { href: '/doctor-dashboard', label: 'Doctor Dashboard', icon: <BriefcaseMedical /> },
  { href: '/appointments', label: 'Appointments', icon: <Calendar /> },
  { href: '/health-records', label: 'Health Records', icon: <FileText /> },
  { href: '/reminders', label: 'Reminders', icon: <Bell /> },
  { href: '/login', label: 'Login', icon: <LogIn /> },
];

export default function SidebarNav() {
  const pathname = usePathname();

  return (
    <SidebarMenu>
      {navItems.map((item) => (
        <SidebarMenuItem key={item.href}>
          <SidebarMenuButton
            asChild
            isActive={pathname === item.href}
            tooltip={item.label}
          >
            <Link href={item.href}>
              {item.icon}
              <span>{item.label}</span>
            </Link>
          </SidebarMenuButton>
        </SidebarMenuItem>
      ))}
    </SidebarMenu>
  );
}

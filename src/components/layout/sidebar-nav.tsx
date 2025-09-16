'use client';

import { usePathname } from 'next/navigation';
import Link from 'next/link';
import { SidebarMenu, SidebarMenuItem, SidebarMenuButton } from '@/components/ui/sidebar';
import { Stethoscope, Users, Calendar, Video, Bell, LayoutDashboard, FileText } from 'lucide-react';

const navItems = [
  { href: '/', label: 'Dashboard', icon: <LayoutDashboard /> },
  { href: '/symptom-checker', label: 'Symptom Checker', icon: <Stethoscope /> },
  { href: '/providers', label: 'Providers', icon: <Users /> },
  { href: '/appointments', label: 'Appointments', icon: <Calendar /> },
  { href: '/consultation', label: 'Virtual Consultation', icon: <Video /> },
  { href: '/health-records', label: 'Health Records', icon: <FileText /> },
  { href: '/reminders', label: 'Reminders', icon: <Bell /> },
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

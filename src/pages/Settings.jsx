import Card, { CardHeader, CardTitle, CardContent } from '../components/ui/Card';
import Button from '../components/ui/Button';
import { Bell, Moon, Shield, User } from 'lucide-react';

const Settings = () => {
    return (
        <div className="space-y-6 max-w-4xl mx-auto">
            <h1 className="text-3xl font-bold">Settings</h1>

            <div className="grid gap-6">
                {/* Account Settings */}
                <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                            <User className="w-5 h-5 text-primary" />
                            Account Information
                        </CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div className="space-y-1">
                                <label className="text-sm font-medium text-muted-foreground">Full Name</label>
                                <div className="p-2 rounded-md bg-secondary/50 border border-border">John Doe</div>
                            </div>
                            <div className="space-y-1">
                                <label className="text-sm font-medium text-muted-foreground">Email</label>
                                <div className="p-2 rounded-md bg-secondary/50 border border-border">john@example.com</div>
                            </div>
                        </div>
                        <Button variant="outline">Edit Profile</Button>
                    </CardContent>
                </Card>

                {/* Appearance */}
                <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                            <Moon className="w-5 h-5 text-primary" />
                            Appearance
                        </CardTitle>
                    </CardHeader>
                    <CardContent className="flex items-center justify-between">
                        <div>
                            <div className="font-medium">Dark Mode</div>
                            <p className="text-sm text-muted-foreground">Toggle application theme</p>
                        </div>
                        <div className="flex items-center gap-2">
                            <span className="text-sm text-muted-foreground">On</span>
                            <div className="w-12 h-6 rounded-full bg-primary relative cursor-pointer">
                                <div className="absolute right-1 top-1 w-4 h-4 rounded-full bg-white shadow-sm" />
                            </div>
                        </div>
                    </CardContent>
                </Card>

                {/* Notifications */}
                <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                            <Bell className="w-5 h-5 text-primary" />
                            Notifications
                        </CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <div className="flex items-center justify-between">
                            <div>
                                <div className="font-medium">Price Alerts</div>
                                <p className="text-sm text-muted-foreground">Get notified when stocks hit your target price</p>
                            </div>
                            <div className="w-12 h-6 rounded-full bg-primary relative cursor-pointer">
                                <div className="absolute right-1 top-1 w-4 h-4 rounded-full bg-white shadow-sm" />
                            </div>
                        </div>
                        <div className="flex items-center justify-between">
                            <div>
                                <div className="font-medium">Market News</div>
                                <p className="text-sm text-muted-foreground">Daily summaries of market activity</p>
                            </div>
                            <div className="w-12 h-6 rounded-full bg-secondary relative cursor-pointer">
                                <div className="absolute left-1 top-1 w-4 h-4 rounded-full bg-white shadow-sm" />
                            </div>
                        </div>
                    </CardContent>
                </Card>

                {/* Security */}
                <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                            <Shield className="w-5 h-5 text-primary" />
                            Security
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        <Button variant="outline" className="text-destructive hover:text-destructive hover:bg-destructive/10 border-destructive/50">
                            Change Password
                        </Button>
                    </CardContent>
                </Card>
            </div>
        </div>
    );
};

export default Settings;

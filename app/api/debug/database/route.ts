import { NextRequest, NextResponse } from 'next/server';
import dbConnect, { showDatabaseStatus } from '@/lib/mongodb-memory';

export async function GET(request: NextRequest) {
  try {
    console.log('🔍 DEBUG: Database status requested');
    
    await dbConnect();
    showDatabaseStatus();
    
    return NextResponse.json({ 
      message: 'Database status logged to console',
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    console.error('❌ Error in debug endpoint:', error);
    return NextResponse.json(
      { error: 'Error interno del servidor' },
      { status: 500 }
    );
  }
}




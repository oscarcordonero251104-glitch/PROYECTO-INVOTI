import { NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { hashPassword, generateToken } from '@/lib/auth'

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const { usuario, password, nombre, rol } = body

    if (!usuario || !password || !nombre) {
      return NextResponse.json(
        { error: 'Usuario, contraseña y nombre son obligatorios' },
        { status: 400 }
      )
    }

    if (password.length < 8) {
      return NextResponse.json(
        { error: 'La contraseña debe tener al menos 8 caracteres' },
        { status: 400 }
      )
    }

    const existing = await db.user.findUnique({
      where: { usuario: usuario.toUpperCase() },
    })

    if (existing) {
      return NextResponse.json(
        { error: 'El usuario ya existe' },
        { status: 409 }
      )
    }

    const hashedPassword = await hashPassword(password)
    const user = await db.user.create({
      data: {
        usuario: usuario.toUpperCase(),
        password: hashedPassword,
        nombre,
        rol: rol || 'tecnico',
        estado: 'activo',
      },
    })

    const token = generateToken({
      id: user.id,
      usuario: user.usuario,
      nombre: user.nombre,
      rol: user.rol,
      estado: user.estado,
    })

    return NextResponse.json({
      token,
      user: {
        id: user.id,
        usuario: user.usuario,
        nombre: user.nombre,
        rol: user.rol,
      },
    })
  } catch (error) {
    console.error('Register error:', error)
    return NextResponse.json(
      { error: 'Error interno del servidor' },
      { status: 500 }
    )
  }
}
